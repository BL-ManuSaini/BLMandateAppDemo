import { CFPEnrollment } from '../models/cfp-enrollment.model';

interface CreateCFPEnrollmentInput {
  candidateId: string;
  coeId: string;
  requirementId: string;
  startedAt?: string;
  status?: string;
}

interface UpdateCFPEnrollmentInput {
  startedAt?: string;
  status?: string;
}

interface CFPEnrollmentFilter {
  candidateId?: string;
  coeId?: string;
  requirementId?: string;
  status?: string;
}

class CFPEnrollmentService {
  /**
   * Get all CFP enrollments with filtering
   */
  async findAll(filter: CFPEnrollmentFilter = {}) {
    const query: any = {};

    if (filter.candidateId) {
      query.candidateId = filter.candidateId;
    }

    if (filter.coeId) {
      query.coeId = filter.coeId;
    }

    if (filter.requirementId) {
      query.requirementId = filter.requirementId;
    }

    if (filter.status) {
      query.status = filter.status;
    }

    const enrollments = await CFPEnrollment.find(query)
      .sort({ createdAt: -1 })
      .lean();

    return enrollments.map((enrollment) => this.toResponse(enrollment));
  }

  /**
   * Get CFP enrollment by ID
   */
  async findById(id: string) {
    const enrollment = await CFPEnrollment.findById(id).lean();

    if (!enrollment) {
      return null;
    }

    return this.toResponse(enrollment);
  }

  /**
   * Create CFP enrollment
   */
  async create(input: CreateCFPEnrollmentInput) {
    const enrollment = await CFPEnrollment.create({
      candidateId: input.candidateId,
      coeId: input.coeId,
      requirementId: input.requirementId,
      startedAt: input.startedAt ? new Date(input.startedAt) : new Date(),
      status: input.status || 'started',
    });

    return this.findById(enrollment._id.toString());
  }

  /**
   * Update CFP enrollment
   */
  async update(id: string, input: UpdateCFPEnrollmentInput) {
    const enrollment = await CFPEnrollment.findById(id);

    if (!enrollment) {
      throw new Error('CFP enrollment not found');
    }

    const updateData: any = {};

    if (input.startedAt) updateData.startedAt = new Date(input.startedAt);
    if (input.status) updateData.status = input.status;

    await CFPEnrollment.findByIdAndUpdate(id, updateData);

    return this.findById(id);
  }

  /**
   * Delete CFP enrollment
   */
  async delete(id: string) {
    const enrollment = await CFPEnrollment.findById(id);

    if (!enrollment) {
      throw new Error('CFP enrollment not found');
    }

    await CFPEnrollment.findByIdAndDelete(id);
    return true;
  }

  /**
   * Get enrollments by candidate
   */
  async findByCandidateId(candidateId: string) {
    return this.findAll({ candidateId });
  }

  /**
   * Get enrollments by COE
   */
  async findByCoeId(coeId: string) {
    return this.findAll({ coeId });
  }

  /**
   * Get enrollments by requirement
   */
  async findByRequirementId(requirementId: string) {
    return this.findAll({ requirementId });
  }

  /**
   * Get CFP enrollment statistics
   */
  async getStats() {
    const total = await CFPEnrollment.countDocuments();
    const byStatus = await CFPEnrollment.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const byCoe = await CFPEnrollment.aggregate([
      {
        $group: {
          _id: '$coeId',
          count: { $sum: 1 },
        },
      },
    ]);

    return {
      total,
      byStatus: byStatus.reduce(
        (acc, item) => ({
          ...acc,
          [item._id]: item.count,
        }),
        {}
      ),
      byCoe: byCoe.reduce(
        (acc, item) => ({
          ...acc,
          [item._id]: item.count,
        }),
        {}
      ),
    };
  }

  /**
   * Transform document to response format
   */
  private toResponse(enrollment: any) {
    return {
      id: enrollment._id.toString(),
      candidateId: enrollment.candidateId,
      coeId: enrollment.coeId,
      requirementId: enrollment.requirementId,
      startedAt: enrollment.startedAt.toISOString(),
      status: enrollment.status,
      createdAt: enrollment.createdAt.toISOString(),
      updatedAt: enrollment.updatedAt.toISOString(),
    };
  }
}

export default new CFPEnrollmentService();