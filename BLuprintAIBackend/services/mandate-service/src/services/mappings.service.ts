import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { NotFoundError } from '../middleware/error.middleware';
import { MappingStatus } from 'shared';

interface CreateMappingInput {
  requirementId: string;
  status?: MappingStatus;
  createdBy?: string;
  currentOwnerRole?: string;
  notes?: string;
}

interface UpdateMappingInput {
  status?: MappingStatus;
  currentOwnerRole?: string;
  notes?: string;
}

interface CreateLineItemInput {
  mappingId: string;
  candidateId: string;
  proposedTech?: string;
  allocationType?: string;
}

interface MappingFilter {
  search?: string;
  status?: MappingStatus;
  requirementId?: string;
}

class MappingService {
  /**
   * Get all mappings with filtering
   */
  async findAll(filter: MappingFilter = {}) {
    const where: any = {};

    if (filter.status) {
      where.status = filter.status;
    }

    if (filter.requirementId) {
      where.requirementId = filter.requirementId;
    }

    if (filter.search) {
      where.OR = [
        { notes: { contains: filter.search, mode: 'insensitive' } },
        { requirement: { requirementCode: { contains: filter.search, mode: 'insensitive' } } },
      ];
    }

    const mappings = await prisma.mapping.findMany({
      where,
      include: {
        requirement: {
          select: {
            id: true,
            requirementCode: true,
            techStack: true,
            companyName: true,
          },
        },
        lineItems: {
          select: {
            id: true,
            candidateId: true,
            proposedTech: true,
            allocationType: true,
            createdAt: true,
          },
        },
        _count: {
          select: { lineItems: true, approvals: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return mappings.map((mapping) => ({
      id: mapping.id,
      requirementId: mapping.requirementId,
      requirement: mapping.requirement
        ? {
            id: mapping.requirement.id,
            requirementCode: mapping.requirement.requirementCode,
            techStack: mapping.requirement.techStack,
            companyName: mapping.requirement.companyName,
          }
        : null,
      status: mapping.status as MappingStatus,
      createdBy: mapping.createdBy,
      currentOwnerRole: mapping.currentOwnerRole,
      notes: mapping.notes,
      lineItemsCount: mapping._count.lineItems,
      approvalsCount: mapping._count.approvals,
      lineItems: mapping.lineItems.map((item) => ({
        id: item.id,
        candidateId: item.candidateId,
        proposedTech: item.proposedTech,
        allocationType: item.allocationType,
        createdAt: item.createdAt.toISOString(),
      })),
      createdAt: mapping.createdAt.toISOString(),
      updatedAt: mapping.updatedAt.toISOString(),
    }));
  }

  /**
   * Get mapping by ID
   */
  async findById(id: string) {
    const mapping = await prisma.mapping.findUnique({
      where: { id },
      include: {
        requirement: {
          select: {
            id: true,
            requirementCode: true,
            techStack: true,
            companyName: true,
            mandateId: true,
          },
        },
        lineItems: {
          include: {
            discussionLogs: {
              select: {
                id: true,
                coordinatorId: true,
                outcome: true,
                notes: true,
                followUpDate: true,
                createdAt: true,
              },
            },
          },
        },
        approvals: {
          orderBy: { timestamp: 'desc' },
        },
      },
    });

    if (!mapping) {
      return null;
    }

    return {
      id: mapping.id,
      requirementId: mapping.requirementId,
      requirement: mapping.requirement
        ? {
            id: mapping.requirement.id,
            requirementCode: mapping.requirement.requirementCode,
            techStack: mapping.requirement.techStack,
            companyName: mapping.requirement.companyName,
            mandateId: mapping.requirement.mandateId,
          }
        : null,
      status: mapping.status as MappingStatus,
      createdBy: mapping.createdBy,
      currentOwnerRole: mapping.currentOwnerRole,
      notes: mapping.notes,
      lineItems: mapping.lineItems.map((item) => ({
        id: item.id,
        candidateId: item.candidateId,
        proposedTech: item.proposedTech,
        allocationType: item.allocationType,
        discussionLogs: item.discussionLogs.map((log) => ({
          id: log.id,
          coordinatorId: log.coordinatorId,
          outcome: log.outcome,
          notes: log.notes,
          followUpDate: log.followUpDate?.toISOString(),
          createdAt: log.createdAt.toISOString(),
        })),
        createdAt: item.createdAt.toISOString(),
      })),
      approvals: mapping.approvals.map((approval) => ({
        id: approval.id,
        actorRole: approval.actorRole,
        actorId: approval.actorId,
        decision: approval.decision,
        comment: approval.comment,
        timestamp: approval.timestamp.toISOString(),
      })),
      createdAt: mapping.createdAt.toISOString(),
      updatedAt: mapping.updatedAt.toISOString(),
    };
  }

  /**
   * Create mapping
   */
  async create(input: CreateMappingInput) {
    // Verify requirement exists
    const requirement = await prisma.requirement.findUnique({
      where: { id: input.requirementId },
    });

    if (!requirement) {
      throw new NotFoundError('Requirement not found');
    }

    const mapping = await prisma.mapping.create({
      data: {
        id: uuidv4(),
        requirementId: input.requirementId,
        status: input.status || MappingStatus.DRAFT,
        createdBy: input.createdBy,
        currentOwnerRole: input.currentOwnerRole,
        notes: input.notes,
      },
    });

    return this.findById(mapping.id);
  }

  /**
   * Update mapping
   */
  async update(id: string, input: UpdateMappingInput) {
    const mapping = await prisma.mapping.findUnique({
      where: { id },
    });

    if (!mapping) {
      throw new NotFoundError('Mapping not found');
    }

    await prisma.mapping.update({
      where: { id },
      data: {
        status: input.status,
        currentOwnerRole: input.currentOwnerRole,
        notes: input.notes,
      },
    });

    return this.findById(id);
  }

  /**
   * Delete mapping (soft delete by setting status to cancelled)
   */
  async delete(id: string) {
    const mapping = await prisma.mapping.findUnique({
      where: { id },
    });

    if (!mapping) {
      throw new NotFoundError('Mapping not found');
    }

    // Delete line items and approvals first
    await prisma.mappingLineItem.deleteMany({
      where: { mappingId: id },
    });

    await prisma.approval.deleteMany({
      where: { mappingId: id },
    });

    await prisma.mapping.delete({
      where: { id },
    });

    return true;
  }

  /**
   * Get mappings by requirement
   */
  async findByRequirementId(requirementId: string) {
    return this.findAll({ requirementId });
  }

  /**
   * Add line item to mapping
   */
  async addLineItem(input: CreateLineItemInput) {
    const mapping = await prisma.mapping.findUnique({
      where: { id: input.mappingId },
    });

    if (!mapping) {
      throw new NotFoundError('Mapping not found');
    }

    const lineItem = await prisma.mappingLineItem.create({
      data: {
        id: uuidv4(),
        mappingId: input.mappingId,
        candidateId: input.candidateId,
        proposedTech: input.proposedTech,
        allocationType: input.allocationType || 'Primary',
      },
    });

    return {
      id: lineItem.id,
      mappingId: lineItem.mappingId,
      candidateId: lineItem.candidateId,
      proposedTech: lineItem.proposedTech,
      allocationType: lineItem.allocationType,
      createdAt: lineItem.createdAt.toISOString(),
    };
  }

  /**
   * Remove line item from mapping
   */
  async removeLineItem(lineItemId: string) {
    const lineItem = await prisma.mappingLineItem.findUnique({
      where: { id: lineItemId },
    });

    if (!lineItem) {
      throw new NotFoundError('Line item not found');
    }

    await prisma.mappingLineItem.delete({
      where: { id: lineItemId },
    });

    return true;
  }

  /**
   * Get mapping statistics
   */
  async getStats() {
    const total = await prisma.mapping.count();
    const byStatus = await prisma.mapping.groupBy({
      by: ['status'],
      _count: true,
    });

    const lineItemsCount = await prisma.mappingLineItem.count();

    return {
      total,
      lineItemsCount,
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

export default new MappingService();