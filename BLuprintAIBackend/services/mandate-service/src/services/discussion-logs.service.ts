import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { NotFoundError } from '../middleware/error.middleware';
import { DiscussionOutcome } from 'shared';

interface CreateDiscussionLogInput {
  mappingLineItemId: string;
  coordinatorId: string;
  outcome: DiscussionOutcome;
  notes?: string;
  followUpDate?: string;
}

interface DiscussionLogFilter {
  mappingLineItemId?: string;
  coordinatorId?: string;
  outcome?: DiscussionOutcome;
}

class DiscussionLogService {
  /**
   * Get all discussion logs with filtering
   */
  async findAll(filter: DiscussionLogFilter = {}) {
    const where: any = {};

    if (filter.mappingLineItemId) {
      where.mappingLineItemId = filter.mappingLineItemId;
    }

    if (filter.coordinatorId) {
      where.coordinatorId = filter.coordinatorId;
    }

    if (filter.outcome) {
      where.outcome = filter.outcome;
    }

    const logs = await prisma.discussionLog.findMany({
      where,
      include: {
        mappingLineItem: {
          select: {
            id: true,
            candidateId: true,
            mappingId: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return logs.map((log) => ({
      id: log.id,
      mappingLineItemId: log.mappingLineItemId,
      mappingLineItem: log.mappingLineItem
        ? {
            id: log.mappingLineItem.id,
            candidateId: log.mappingLineItem.candidateId,
            mappingId: log.mappingLineItem.mappingId,
          }
        : null,
      coordinatorId: log.coordinatorId,
      outcome: log.outcome as DiscussionOutcome,
      notes: log.notes,
      followUpDate: log.followUpDate?.toISOString(),
      createdAt: log.createdAt.toISOString(),
    }));
  }

  /**
   * Get discussion log by ID
   */
  async findById(id: string) {
    const log = await prisma.discussionLog.findUnique({
      where: { id },
      include: {
        mappingLineItem: {
          select: {
            id: true,
            candidateId: true,
            mappingId: true,
          },
        },
      },
    });

    if (!log) {
      return null;
    }

    return {
      id: log.id,
      mappingLineItemId: log.mappingLineItemId,
      mappingLineItem: log.mappingLineItem
        ? {
            id: log.mappingLineItem.id,
            candidateId: log.mappingLineItem.candidateId,
            mappingId: log.mappingLineItem.mappingId,
          }
        : null,
      coordinatorId: log.coordinatorId,
      outcome: log.outcome as DiscussionOutcome,
      notes: log.notes,
      followUpDate: log.followUpDate?.toISOString(),
      createdAt: log.createdAt.toISOString(),
    };
  }

  /**
   * Create discussion log
   */
  async create(input: CreateDiscussionLogInput) {
    // Verify mapping line item exists
    const lineItem = await prisma.mappingLineItem.findUnique({
      where: { id: input.mappingLineItemId },
    });

    if (!lineItem) {
      throw new NotFoundError('Mapping line item not found');
    }

    const log = await prisma.discussionLog.create({
      data: {
        id: uuidv4(),
        mappingLineItemId: input.mappingLineItemId,
        coordinatorId: input.coordinatorId,
        outcome: input.outcome,
        notes: input.notes,
        followUpDate: input.followUpDate ? new Date(input.followUpDate) : null,
      },
    });

    return this.findById(log.id);
  }

  /**
   * Delete discussion log
   */
  async delete(id: string) {
    const log = await prisma.discussionLog.findUnique({
      where: { id },
    });

    if (!log) {
      throw new NotFoundError('Discussion log not found');
    }

    await prisma.discussionLog.delete({
      where: { id },
    });

    return true;
  }

  /**
   * Get discussion logs by line item
   */
  async findByLineItemId(mappingLineItemId: string) {
    return this.findAll({ mappingLineItemId });
  }

  /**
   * Get discussion logs by coordinator
   */
  async findByCoordinatorId(coordinatorId: string) {
    return this.findAll({ coordinatorId });
  }

  /**
   * Get follow-up due today
   */
  async getFollowUpsDueToday() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const logs = await prisma.discussionLog.findMany({
      where: {
        followUpDate: {
          gte: today,
          lt: tomorrow,
        },
        outcome: DiscussionOutcome.RESCHEDULE,
      },
      include: {
        mappingLineItem: {
          select: {
            id: true,
            candidateId: true,
            mapping: {
              select: {
                id: true,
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
        },
      },
    });

    return logs.map((log) => ({
      id: log.id,
      coordinatorId: log.coordinatorId,
      outcome: log.outcome,
      notes: log.notes,
      followUpDate: log.followUpDate?.toISOString(),
      candidateId: log.mappingLineItem.candidateId,
      mappingId: log.mappingLineItem.mapping?.id,
      requirement: log.mappingLineItem.mapping?.requirement
        ? {
            id: log.mappingLineItem.mapping.requirement.id,
            requirementCode: log.mappingLineItem.mapping.requirement.requirementCode,
            companyName: log.mappingLineItem.mapping.requirement.companyName,
          }
        : null,
      createdAt: log.createdAt.toISOString(),
    }));
  }

  /**
   * Get discussion log statistics
   */
  async getStats() {
    const total = await prisma.discussionLog.count();
    const byOutcome = await prisma.discussionLog.groupBy({
      by: ['outcome'],
      _count: true,
    });

    return {
      total,
      byOutcome: byOutcome.reduce(
        (acc, item) => ({
          ...acc,
          [item.outcome]: item._count,
        }),
        {}
      ),
    };
  }
}

export default new DiscussionLogService();