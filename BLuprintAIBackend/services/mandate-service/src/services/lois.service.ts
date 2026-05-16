import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { NotFoundError } from '../middleware/error.middleware';
import { LOIStatus } from 'shared';

interface CreateLOIInput {
  candidateId: string;
  requirementId?: string;
  mappingId?: string;
  sentAt?: string;
  documentUrl?: string;
  status?: LOIStatus;
}

interface UpdateLOIInput {
  sentAt?: string;
  signedAt?: string;
  documentUrl?: string;
  status?: LOIStatus;
}

interface LOIFilter {
  candidateId?: string;
  requirementId?: string;
  mappingId?: string;
  status?: LOIStatus;
}

class LOIService {
  /**
   * Get all LOIs with filtering
   */
  async findAll(filter: LOIFilter = {}) {
    const where: any = {};

    if (filter.candidateId) {
      where.candidateId = filter.candidateId;
    }

    if (filter.requirementId) {
      where.requirementId = filter.requirementId;
    }

    if (filter.mappingId) {
      where.mappingId = filter.mappingId;
    }

    if (filter.status) {
      where.status = filter.status;
    }

    const lois = await prisma.lOI.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return lois.map((loi) => ({
      id: loi.id,
      candidateId: loi.candidateId,
      requirementId: loi.requirementId,
      mappingId: loi.mappingId,
      sentAt: loi.sentAt?.toISOString(),
      signedAt: loi.signedAt?.toISOString(),
      documentUrl: loi.documentUrl,
      status: loi.status as LOIStatus,
      createdAt: loi.createdAt.toISOString(),
      updatedAt: loi.updatedAt.toISOString(),
    }));
  }

  /**
   * Get LOI by ID
   */
  async findById(id: string) {
    const loi = await prisma.lOI.findUnique({
      where: { id },
    });

    if (!loi) {
      return null;
    }

    return {
      id: loi.id,
      candidateId: loi.candidateId,
      requirementId: loi.requirementId,
      mappingId: loi.mappingId,
      sentAt: loi.sentAt?.toISOString(),
      signedAt: loi.signedAt?.toISOString(),
      documentUrl: loi.documentUrl,
      status: loi.status as LOIStatus,
      createdAt: loi.createdAt.toISOString(),
      updatedAt: loi.updatedAt.toISOString(),
    };
  }

  /**
   * Create LOI
   */
  async create(input: CreateLOIInput) {
    const loi = await prisma.lOI.create({
      data: {
        id: uuidv4(),
        candidateId: input.candidateId,
        requirementId: input.requirementId,
        mappingId: input.mappingId,
        sentAt: input.sentAt ? new Date(input.sentAt) : new Date(),
        documentUrl: input.documentUrl,
        status: input.status || LOIStatus.SENT,
      },
    });

    return this.findById(loi.id);
  }

  /**
   * Update LOI
   */
  async update(id: string, input: UpdateLOIInput) {
    const loi = await prisma.lOI.findUnique({
      where: { id },
    });

    if (!loi) {
      throw new NotFoundError('LOI not found');
    }

    await prisma.lOI.update({
      where: { id },
      data: {
        sentAt: input.sentAt ? new Date(input.sentAt) : undefined,
        signedAt: input.signedAt ? new Date(input.signedAt) : undefined,
        documentUrl: input.documentUrl,
        status: input.status,
      },
    });

    return this.findById(id);
  }

  /**
   * Mark LOI as signed
   */
  async markSigned(id: string, signedAt?: string) {
    const loi = await prisma.lOI.findUnique({
      where: { id },
    });

    if (!loi) {
      throw new NotFoundError('LOI not found');
    }

    await prisma.lOI.update({
      where: { id },
      data: {
        signedAt: signedAt ? new Date(signedAt) : new Date(),
        status: LOIStatus.SIGNED,
      },
    });

    return this.findById(id);
  }

  /**
   * Delete LOI
   */
  async delete(id: string) {
    const loi = await prisma.lOI.findUnique({
      where: { id },
    });

    if (!loi) {
      throw new NotFoundError('LOI not found');
    }

    await prisma.lOI.delete({
      where: { id },
    });

    return true;
  }

  /**
   * Get LOIs by candidate
   */
  async findByCandidateId(candidateId: string) {
    return this.findAll({ candidateId });
  }

  /**
   * Get LOIs by requirement
   */
  async findByRequirementId(requirementId: string) {
    return this.findAll({ requirementId });
  }

  /**
   * Get LOI statistics
   */
  async getStats() {
    const total = await prisma.lOI.count();
    const byStatus = await prisma.lOI.groupBy({
      by: ['status'],
      _count: true,
    });

    const signedCount = await prisma.lOI.count({
      where: {
        signedAt: { not: null },
      },
    });

    return {
      total,
      signedCount,
      byStatus: byStatus.reduce(
        (acc, item) => ({
          ...acc,
          [item.status]: item._count,
        }),
        {}
      ),
    };
  }
}

export default new LOIService();