import { Request, Response } from 'express';
import { z } from 'zod';
import discussionLogService from '../services/discussion-logs.service';
import { sendSuccess, sendCreated, sendError, sendNotFound } from '../utils/response';
import { validateBody, validateQuery } from '../middleware/validation.middleware';
import { DiscussionOutcome } from 'shared';

// Validation schemas
const createDiscussionLogSchema = z.object({
  mappingLineItemId: z.string().uuid('Mapping line item ID must be a valid UUID'),
  coordinatorId: z.string().min(1, 'Coordinator ID is required'),
  outcome: z.nativeEnum(DiscussionOutcome),
  notes: z.string().optional(),
  followUpDate: z.string().datetime().optional(),
});

const filterQuerySchema = z.object({
  mappingLineItemId: z.string().uuid().optional(),
  coordinatorId: z.string().optional(),
  outcome: z.nativeEnum(DiscussionOutcome).optional(),
});

class DiscussionLogsController {
  /**
   * List all discussion logs
   * GET /discussion-logs
   */
  list = [
    validateQuery(filterQuerySchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { mappingLineItemId, coordinatorId, outcome } = req.query as any;
        const logs = await discussionLogService.findAll({ mappingLineItemId, coordinatorId, outcome });
        sendSuccess(res, logs);
      } catch (error: any) {
        sendError(res, error.message, 500);
      }
    },
  ];

  /**
   * Get discussion log by ID
   * GET /discussion-logs/:id
   */
  async get(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const log = await discussionLogService.findById(id);

      if (!log) {
        sendNotFound(res, 'Discussion log not found');
        return;
      }

      sendSuccess(res, log);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Create discussion log
   * POST /discussion-logs
   */
  create = [
    validateBody(createDiscussionLogSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const log = await discussionLogService.create(req.body);
        sendCreated(res, log, 'Discussion log created successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Delete discussion log
   * DELETE /discussion-logs/:id
   */
  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await discussionLogService.delete(id);
      sendSuccess(res, null, 200, 'Discussion log deleted successfully');
    } catch (error: any) {
      sendError(res, error.message, error.statusCode || 500);
    }
  }

  /**
   * Get discussion logs by line item
   * GET /discussion-logs/line-item/:mappingLineItemId
   */
  async getByLineItem(req: Request, res: Response): Promise<void> {
    try {
      const { mappingLineItemId } = req.params;
      const logs = await discussionLogService.findByLineItemId(mappingLineItemId);
      sendSuccess(res, logs);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get follow-ups due today
   * GET /discussion-logs/follow-ups/today
   */
  async getFollowUpsToday(_req: Request, res: Response): Promise<void> {
    try {
      const followUps = await discussionLogService.getFollowUpsDueToday();
      sendSuccess(res, followUps);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get discussion log statistics
   * GET /discussion-logs/stats
   */
  async getStats(_req: Request, res: Response): Promise<void> {
    try {
      const stats = await discussionLogService.getStats();
      sendSuccess(res, stats);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }
}

export default new DiscussionLogsController();