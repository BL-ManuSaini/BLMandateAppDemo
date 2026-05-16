import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { NotFoundError } from '../middleware/error.middleware';
import { RequirementStatus } from 'shared';

interface CreateRequirementInput {
  mandateId: string;
  companyName: string;
  requirementCode?: string;
  techStack: string;
  intakeType: string;
  expLevel?: string;
  location: string;
  onboardingDate?: string;
  openPositions?: number;
  status?: RequirementStatus;
  targetCoeIds?: string[];
}

interface UpdateRequirementInput {
  companyName?: string;
  techStack?: string;
  intakeType?: string;
  expLevel?: string;
  location?: string;
  onboardingDate?: string;
  openPositions?: number;
  filledPositions?: number;
  status?: RequirementStatus;
  targetCoeIds?: string[];
}

interface RequirementFilter {
  search?: string;
  status?: RequirementStatus;
  mandateId?: string;
  techStack?: string;
}

class RequirementService {
  /**
   * Generate unique requirement code
   */
  private async generateRequirementCode(): Promise<string> {
    const count = await prisma.requirement.count();
    const code = `REQ-${String(count + 1).padStart(5, '0')}`;

    // Ensure uniqueness
    const existing = await prisma.requirement.findUnique({
      where: { requirementCode: code },
    });

    if (existing) {
      // If collision, generate with timestamp
      return `REQ-${Date.now()}`;
    }

    return code;
  }

  /**
   * Get all requirements with filtering
   */
  async findAll(filter: RequirementFilter = {}) {
    const where: any = {};

    if (filter.status) {
      where.status = filter.status;
    }

    if (filter.mandateId) {
      where.mandateId = filter.mandateId;
    }

    if (filter.techStack) {
      where.techStack = filter.techStack;
    }

    if (filter.search) {
      where.OR = [
        { companyName: { contains: filter.search, mode: 'insensitive' } },
        { requirementCode: { contains: filter.search, mode: 'insensitive' } },
        { techStack: { contains: filter.search, mode: 'insensitive' } },
      ];
    }

    const requirements = await prisma.requirement.findMany({
      where,
      include: {
        mandate: {
          select: {
            id: true,
            companyName: true,
            mandateType: true,
          },
        },
        _count: {
          select: { mappings: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return requirements.map((req) => ({
      id: req.id,
      mandateId: req.mandateId,
      mandate: req.mandate
        ? {
            id: req.mandate.id,
            companyName: req.mandate.companyName,
            mandateType: req.mandate.mandateType,
          }
        : null,
      companyName: req.companyName,
      requirementCode: req.requirementCode,
      techStack: req.techStack,
      intakeType: req.intakeType,
      expLevel: req.expLevel,
      location: req.location,
      onboardingDate: req.onboardingDate?.toISOString(),
      openPositions: req.openPositions,
      filledPositions: req.filledPositions,
      status: req.status as RequirementStatus,
      targetCoeIds: req.targetCoeIds,
      mappingsCount: req._count.mappings,
      createdAt: req.createdAt.toISOString(),
      updatedAt: req.updatedAt.toISOString(),
    }));
  }

  /**
   * Get requirement by ID
   */
  async findById(id: string) {
    const requirement = await prisma.requirement.findUnique({
      where: { id },
      include: {
        mandate: {
          select: {
            id: true,
            companyName: true,
            mandateType: true,
            clientId: true,
          },
        },
        mappings: {
          select: {
            id: true,
            status: true,
            createdAt: true,
          },
        },
      },
    });

    if (!requirement) {
      return null;
    }

    return {
      id: requirement.id,
      mandateId: requirement.mandateId,
      mandate: requirement.mandate
        ? {
            id: requirement.mandate.id,
            companyName: requirement.mandate.companyName,
            mandateType: requirement.mandate.mandateType,
            clientId: requirement.mandate.clientId,
          }
        : null,
      companyName: requirement.companyName,
      requirementCode: requirement.requirementCode,
      techStack: requirement.techStack,
      intakeType: requirement.intakeType,
      expLevel: requirement.expLevel,
      location: requirement.location,
      onboardingDate: requirement.onboardingDate?.toISOString(),
      openPositions: requirement.openPositions,
      filledPositions: requirement.filledPositions,
      status: requirement.status as RequirementStatus,
      targetCoeIds: requirement.targetCoeIds,
      mappings: requirement.mappings.map((m) => ({
        id: m.id,
        status: m.status,
        createdAt: m.createdAt.toISOString(),
      })),
      createdAt: requirement.createdAt.toISOString(),
      updatedAt: requirement.updatedAt.toISOString(),
    };
  }

  /**
   * Create requirement
   */
  async create(input: CreateRequirementInput) {
    // Verify mandate exists
    const mandate = await prisma.mandate.findUnique({
      where: { id: input.mandateId },
    });

    if (!mandate) {
      throw new NotFoundError('Mandate not found');
    }

    const requirementCode = input.requirementCode || (await this.generateRequirementCode());

    const requirement = await prisma.requirement.create({
      data: {
        id: uuidv4(),
        mandateId: input.mandateId,
        companyName: input.companyName || mandate.companyName,
        requirementCode,
        techStack: input.techStack,
        intakeType: input.intakeType,
        expLevel: input.expLevel || 'Fresher',
        location: input.location,
        onboardingDate: input.onboardingDate ? new Date(input.onboardingDate) : null,
        openPositions: input.openPositions || 0,
        filledPositions: 0,
        status: input.status || RequirementStatus.DRAFT,
        targetCoeIds: input.targetCoeIds || [],
      },
    });

    return this.findById(requirement.id);
  }

  /**
   * Update requirement
   */
  async update(id: string, input: UpdateRequirementInput) {
    const requirement = await prisma.requirement.findUnique({
      where: { id },
    });

    if (!requirement) {
      throw new NotFoundError('Requirement not found');
    }

    await prisma.requirement.update({
      where: { id },
      data: {
        companyName: input.companyName,
        techStack: input.techStack,
        intakeType: input.intakeType,
        expLevel: input.expLevel,
        location: input.location,
        onboardingDate: input.onboardingDate ? new Date(input.onboardingDate) : undefined,
        openPositions: input.openPositions,
        filledPositions: input.filledPositions,
        status: input.status,
        targetCoeIds: input.targetCoeIds,
      },
    });

    return this.findById(id);
  }

  /**
   * Delete requirement (soft delete by setting status to closed)
   */
  async delete(id: string) {
    const requirement = await prisma.requirement.findUnique({
      where: { id },
    });

    if (!requirement) {
      throw new NotFoundError('Requirement not found');
    }

    await prisma.requirement.update({
      where: { id },
      data: { status: RequirementStatus.CANCELLED },
    });

    return true;
  }

  /**
   * Get requirements by mandate ID
   */
  async findByMandateId(mandateId: string) {
    return this.findAll({ mandateId });
  }

  /**
   * Get requirements by status
   */
  async findByStatus(status: RequirementStatus) {
    return this.findAll({ status });
  }

  /**
   * Update filled positions
   */
  async updateFilledPositions(id: string, filledCount: number) {
    const requirement = await prisma.requirement.findUnique({
      where: { id },
    });

    if (!requirement) {
      throw new NotFoundError('Requirement not found');
    }

    await prisma.requirement.update({
      where: { id },
      data: { filledPositions: filledCount },
    });

    return this.findById(id);
  }

  /**
   * Get requirement statistics
   */
  async getStats() {
    const total = await prisma.requirement.count();
    const byStatus = await prisma.requirement.groupBy({
      by: ['status'],
      _count: true,
    });

    const openPositions = await prisma.requirement.aggregate({
      _sum: {
        openPositions: true,
        filledPositions: true,
      },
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
      totalOpenPositions: openPositions._sum.openPositions || 0,
      totalFilledPositions: openPositions._sum.filledPositions || 0,
    };
  }
}

export default new RequirementService();