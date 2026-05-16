import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { NotFoundError } from '../middleware/error.middleware';
import { ApprovalDecision, MappingStatus } from 'shared';

interface CreateApprovalInput {
  mappingId: string;
  actorRole: string;
  actorId?: string;
  decision: ApprovalDecision;
  comment?: string;
}

interface ApprovalFilter {
  mappingId?: string;
  decision?: ApprovalDecision;
  actorRole?: string;
}

class ApprovalService {
  /**
   * Get all approvals with filtering
   */
  async findAll(filter: ApprovalFilter = {}) {
    const where: any = {};

    if (filter.mappingId) {
      where.mappingId = filter.mappingId;
    }

    if (filter.decision) {
      where.decision = filter.decision;
    }

    if (filter.actorRole) {
      where.actorRole = filter.actorRole;
    }

    const approvals = await prisma.approval.findMany({
      where,
      include: {
        mapping: {
          select: {
            id: true,
            status: true,
            requirement: {
              select: {
                id: true,
                requirementCode: true,
                companyName: true,
              },
            },
          },
        },
      },
      orderBy: { timestamp: 'desc' },
    });

    return approvals.map((approval) => ({
      id: approval.id,
      mappingId: approval.mappingId,
      mapping: approval.mapping
        ? {
            id: approval.mapping.id,
            status: approval.mapping.status,
            requirement: approval.mapping.requirement
              ? {
                  id: approval.mapping.requirement.id,
                  requirementCode: approval.mapping.requirement.requirementCode,
                  companyName: approval.mapping.requirement.companyName,
                }
              : null,
          }
        : null,
      actorRole: approval.actorRole,
      actorId: approval.actorId,
      decision: approval.decision as ApprovalDecision,
      comment: approval.comment,
      timestamp: approval.timestamp.toISOString(),
    }));
  }

  /**
   * Get approval by ID
   */
  async findById(id: string) {
    const approval = await prisma.approval.findUnique({
      where: { id },
      include: {
        mapping: {
          select: {
            id: true,
            status: true,
          },
        },
      },
    });

    if (!approval) {
      return null;
    }

    return {
      id: approval.id,
      mappingId: approval.mappingId,
      mapping: approval.mapping
        ? {
            id: approval.mapping.id,
            status: approval.mapping.status,
          }
        : null,
      actorRole: approval.actorRole,
      actorId: approval.actorId,
      decision: approval.decision as ApprovalDecision,
      comment: approval.comment,
      timestamp: approval.timestamp.toISOString(),
    };
  }

  /**
   * Create approval and update mapping status based on workflow
   */
  async create(input: CreateApprovalInput) {
    // Verify mapping exists
    const mapping = await prisma.mapping.findUnique({
      where: { id: input.mappingId },
    });

    if (!mapping) {
      throw new NotFoundError('Mapping not found');
    }

    // Create approval
    const approval = await prisma.approval.create({
      data: {
        id: uuidv4(),
        mappingId: input.mappingId,
        actorRole: input.actorRole,
        actorId: input.actorId,
        decision: input.decision,
        comment: input.comment,
      },
    });

    // Update mapping status based on approval workflow
    let newStatus = mapping.status;

    if (input.decision === ApprovalDecision.APPROVED) {
      // Progress workflow based on current status
      switch (mapping.status) {
        case MappingStatus.SUBMITTED:
          newStatus = MappingStatus.ENGINEERING_REVIEW;
          break;
        case MappingStatus.ENGINEERING_REVIEW:
          newStatus = MappingStatus.APPROVED_BY_ENG;
          break;
        case MappingStatus.APPROVED_BY_ENG:
          newStatus = MappingStatus.CONFIRMED_BY_MIS;
          break;
        default:
          break;
      }
    } else if (input.decision === ApprovalDecision.REJECTED) {
      newStatus = MappingStatus.DRAFT;
    } else if (input.decision === ApprovalDecision.REVISION_REQUESTED) {
      newStatus = MappingStatus.DRAFT;
    }

    // Update mapping status if changed
    if (newStatus !== mapping.status) {
      await prisma.mapping.update({
        where: { id: input.mappingId },
        data: { status: newStatus },
      });
    }

    return this.findById(approval.id);
  }

  /**
   * Get approvals by mapping ID
   */
  async findByMappingId(mappingId: string) {
    return this.findAll({ mappingId });
  }

  /**
   * Get approval statistics
   */
  async getStats() {
    const total = await prisma.approval.count();
    const byDecision = await prisma.approval.groupBy({
      by: ['decision'],
      _count: true,
    });

    const byActorRole = await prisma.approval.groupBy({
      by: ['actorRole'],
      _count: true,
    });

    return {
      total,
      byDecision: byDecision.reduce(
        (acc, item) => ({
          ...acc,
          [item.decision]: item._count,
        }),
        {}
      ),
      byActorRole: byActorRole.reduce(
        (acc, item) => ({
          ...acc,
          [item.actorRole]: item._count,
        }),
        {}
      ),
    };
  }
}

export default new ApprovalService();