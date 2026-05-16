import { Candidate, ICandidate } from '../models/candidate.model';
import { generateExternalKey } from '../utils/id-generator';
import { CandidateStatus } from 'shared';
import { NotFoundError, BadRequestError } from '../middleware/error.middleware';

interface CreateCandidateInput {
  coeId: number;
  name: string;
  email: string;
  phone: string;
  graduationYear: number;
  stream: string;
  skills: string[];
  resumeLink?: string;
  cgpa?: number;
  status?: CandidateStatus;
  availabilityDate?: string;
}

interface UpdateCandidateInput {
  name?: string;
  email?: string;
  phone?: string;
  coeId?: number;
  graduationYear?: number;
  stream?: string;
  skills?: string[];
  cgpa?: number;
  status?: CandidateStatus;
  availabilityDate?: string;
}

interface CandidateFilter {
  coeId?: string;
  status?: string;
  search?: string;
}

class CandidateService {
  /**
   * Create a new candidate
   */
  async create(input: CreateCandidateInput): Promise<ICandidate> {
    // Check for duplicate email or phone
    const existing = await Candidate.findOne({
      $or: [{ email: input.email.toLowerCase() }, { phone: input.phone }],
    });

    if (existing) {
      throw new BadRequestError('Candidate with this email or phone already exists');
    }

    const candidate = new Candidate({
      ...input,
      email: input.email.toLowerCase(),
      externalKey: generateExternalKey(),
      status: input.status || 'Selected',
      cgpa: input.cgpa || 0,
    });

    return candidate.save();
  }

  /**
   * Get all candidates with filtering
   */
  async findAll(filter: CandidateFilter = {}, page = 1, limit = 50): Promise<{ data: ICandidate[]; total: number }> {
    const query: any = {};

    if (filter.coeId) {
      query.coeId = parseInt(filter.coeId);
    }

    if (filter.status) {
      query.status = filter.status;
    }

    if (filter.search) {
      query.$or = [
        { name: { $regex: filter.search, $options: 'i' } },
        { email: { $regex: filter.search, $options: 'i' } },
      ];
    }

    const total = await Candidate.countDocuments(query);
    const data = await Candidate.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return { data, total };
  }

  /**
   * Get candidate by ID
   */
  async findById(id: string): Promise<ICandidate | null> {
    return Candidate.findById(id);
  }

  /**
   * Update candidate
   */
  async update(id: string, input: UpdateCandidateInput): Promise<ICandidate | null> {
    const candidate = await Candidate.findById(id);

    if (!candidate) {
      throw new NotFoundError('Candidate not found');
    }

    // Check for duplicate email/phone if updating
    if (input.email || input.phone) {
      const existing = await Candidate.findOne({
        _id: { $ne: id },
        $or: [
          input.email ? { email: input.email.toLowerCase() } : {},
          input.phone ? { phone: input.phone } : {},
        ].filter(Boolean),
      });

      if (existing) {
        throw new BadRequestError('Candidate with this email or phone already exists');
      }
    }

    // Update fields
    Object.assign(candidate, input);
    if (input.email) {
      candidate.email = input.email.toLowerCase();
    }

    return candidate.save();
  }

  /**
   * Update candidate status
   */
  async updateStatus(id: string, status: CandidateStatus): Promise<ICandidate | null> {
    const candidate = await Candidate.findById(id);

    if (!candidate) {
      throw new NotFoundError('Candidate not found');
    }

    candidate.status = status;
    return candidate.save();
  }

  /**
   * Delete candidate (soft delete by changing status)
   */
  async delete(id: string): Promise<boolean> {
    const result = await Candidate.findByIdAndDelete(id);
    return !!result;
  }

  /**
   * Bulk import candidates
   */
  async bulkImport(candidates: CreateCandidateInput[]): Promise<{ success: number; failed: number; errors: string[] }> {
    const errors: string[] = [];
    let success = 0;
    let failed = 0;

    for (const candidateData of candidates) {
      try {
        await this.create(candidateData);
        success++;
      } catch (error: any) {
        failed++;
        errors.push(`${candidateData.email}: ${error.message}`);
      }
    }

    return { success, failed, errors };
  }

  /**
   * Get candidates by IDs (for cross-service calls)
   */
  async findByIds(ids: string[]): Promise<ICandidate[]> {
    return Candidate.find({ _id: { $in: ids } });
  }

  /**
   * Get candidate statistics
   */
  async getStats(): Promise<{
    total: number;
    byStatus: Record<string, number>;
    byCoe: Record<string, number>;
  }> {
    const total = await Candidate.countDocuments();

    const byStatusAgg = await Candidate.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const byCoeAgg = await Candidate.aggregate([
      { $group: { _id: '$coeId', count: { $sum: 1 } } },
    ]);

    const byStatus = byStatusAgg.reduce(
      (acc: Record<string, number>, item: any) => ({
        ...acc,
        [item._id || 'Unknown']: item.count,
      }),
      {}
    );

    const byCoe = byCoeAgg.reduce(
      (acc: Record<string, number>, item: any) => ({
        ...acc,
        [item._id || 'Unknown']: item.count,
      }),
      {}
    );

    return {
      total,
      byStatus,
      byCoe,
    };
  }
}

export default new CandidateService();