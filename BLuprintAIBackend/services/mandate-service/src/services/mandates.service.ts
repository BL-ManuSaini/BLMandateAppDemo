import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { NotFoundError } from '../middleware/error.middleware';
import { MandateStatus } from 'shared';

interface CreateMandateInput {
  clientId?: string;
  companyName: string;
  shortName?: string;
  mandateType: string;
  contractRef?: string;
  startDate?: string;
  onboardingDate?: string;
  locations?: string[];
  notes?: string;
  status?: MandateStatus;
  createdBy?: string;
}

interface UpdateMandateInput {
  clientId?: string;
  companyName?: string;
  shortName?: string;
  mandateType?: string;
  contractRef?: string;
  startDate?: string;
  onboardingDate?: string;
  locations?: string[];
  notes?: string;
  status?: MandateStatus;
}

interface MandateFilter {
  search?: string;
  status?: MandateStatus;
  clientId?: string;
}

class MandateService {
  /**
   * Get all mandates with filtering
   */
  async findAll(filter: MandateFilter = {}) {
    const where: any = {};

    if (filter.status) {
      where.status = filter.status;
    }

    if (filter.clientId) {
      where.clientId = filter.clientId;
    }

    if (filter.search) {
      where.OR = [
        { companyName: { contains: filter.search, mode: 'insensitive' } },
        { shortName: { contains: filter.search, mode: 'insensitive' } },
        { contractRef: { contains: filter.search, mode: 'insensitive' } },
      ];
    }

    const mandates = await prisma.mandate.findMany({
      where,
      include: {
        client: {
          select: {
            id: true,
            name: true,
            shortCode: true,
          },
        },
        _count: {
          select: { requirements: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return mandates.map((mandate) => ({
      id: mandate.id,
      clientId: mandate.clientId,
      clientName: mandate.client?.name,
      clientShortCode: mandate.client?.shortCode,
      companyName: mandate.companyName,
      shortName: mandate.shortName,
      mandateType: mandate.mandateType,
      contractRef: mandate.contractRef,
      startDate: mandate.startDate?.toISOString(),
      onboardingDate: mandate.onboardingDate?.toISOString(),
      locations: mandate.locations,
      notes: mandate.notes,
      status: mandate.status as MandateStatus,
      createdBy: mandate.createdBy,
      requirementsCount: mandate._count.requirements,
      createdAt: mandate.createdAt.toISOString(),
      updatedAt: mandate.updatedAt.toISOString(),
    }));
  }

  /**
   * Get mandate by ID
   */
  async findById(id: string) {
    const mandate = await prisma.mandate.findUnique({
      where: { id },
      include: {
        client: {
          select: {
            id: true,
            name: true,
            shortCode: true,
          },
        },
        requirements: {
          select: {
            id: true,
            requirementCode: true,
            techStack: true,
            status: true,
            openPositions: true,
            filledPositions: true,
          },
        },
      },
    });

    if (!mandate) {
      return null;
    }

    return {
      id: mandate.id,
      clientId: mandate.clientId,
      client: mandate.client
        ? {
            id: mandate.client.id,
            name: mandate.client.name,
            shortCode: mandate.client.shortCode,
          }
        : null,
      companyName: mandate.companyName,
      shortName: mandate.shortName,
      mandateType: mandate.mandateType,
      contractRef: mandate.contractRef,
      startDate: mandate.startDate?.toISOString(),
      onboardingDate: mandate.onboardingDate?.toISOString(),
      locations: mandate.locations,
      notes: mandate.notes,
      status: mandate.status as MandateStatus,
      createdBy: mandate.createdBy,
      requirements: mandate.requirements.map((req) => ({
        id: req.id,
        requirementCode: req.requirementCode,
        techStack: req.techStack,
        status: req.status,
        openPositions: req.openPositions,
        filledPositions: req.filledPositions,
      })),
      createdAt: mandate.createdAt.toISOString(),
      updatedAt: mandate.updatedAt.toISOString(),
    };
  }

  /**
   * Create mandate
   */
  async create(input: CreateMandateInput) {
    // Generate mandate code/short name if not provided
    const shortName = input.shortName || input.companyName.substring(0, 3).toUpperCase();

    const mandate = await prisma.mandate.create({
      data: {
        id: uuidv4(),
        clientId: input.clientId,
        companyName: input.companyName,
        shortName,
        mandateType: input.mandateType,
        contractRef: input.contractRef,
        startDate: input.startDate ? new Date(input.startDate) : null,
        onboardingDate: input.onboardingDate ? new Date(input.onboardingDate) : null,
        locations: input.locations || [],
        notes: input.notes,
        status: input.status || MandateStatus.DRAFT,
        createdBy: input.createdBy,
      },
    });

    return this.findById(mandate.id);
  }

  /**
   * Update mandate
   */
  async update(id: string, input: UpdateMandateInput) {
    const mandate = await prisma.mandate.findUnique({
      where: { id },
    });

    if (!mandate) {
      throw new NotFoundError('Mandate not found');
    }

    await prisma.mandate.update({
      where: { id },
      data: {
        clientId: input.clientId,
        companyName: input.companyName,
        shortName: input.shortName,
        mandateType: input.mandateType,
        contractRef: input.contractRef,
        startDate: input.startDate ? new Date(input.startDate) : undefined,
        onboardingDate: input.onboardingDate ? new Date(input.onboardingDate) : undefined,
        locations: input.locations,
        notes: input.notes,
        status: input.status,
      },
    });

    return this.findById(id);
  }

  /**
   * Delete mandate (soft delete by setting status to archived)
   */
  async delete(id: string) {
    const mandate = await prisma.mandate.findUnique({
      where: { id },
    });

    if (!mandate) {
      throw new NotFoundError('Mandate not found');
    }

    await prisma.mandate.update({
      where: { id },
      data: { status: MandateStatus.CLOSED },
    });

    return true;
  }

  /**
   * Get mandates by client ID
   */
  async findByClientId(clientId: string) {
    return this.findAll({ clientId });
  }

  /**
   * Get mandate statistics
   */
  async getStats() {
    const total = await prisma.mandate.count();
    const byStatus = await prisma.mandate.groupBy({
      by: ['status'],
      _count: true,
    });

    return {
      total,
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

export default new MandateService();