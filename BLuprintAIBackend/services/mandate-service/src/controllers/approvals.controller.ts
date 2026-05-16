import { Request, Response } from 'express';
import { z } from 'zod';
import approvalService from '../services/approvals.service';
import { sendSuccess, sendCreated, sendError, sendNotFound } from '../utils/response';
import { validateBody, validateQuery } from '../middleware/validation.middleware';
import { ApprovalDecision } from 'shared';

// Validation schemas
const createApprovalSchema = z.object({
  mappingId: z.string().uuid('Mapping ID must be a valid UUID'),
  actorRole: z.string().min(1, 'Actor role is required'),
  actorId: z.string().optional(),
  decision: z.nativeEnum(ApprovalDecision),
  comment: z.string().optional(),
});

const filterQuerySchema = z.object({
  mappingId: z.string().uuid().optional(),
  decision: z.nativeEnum(ApprovalDecision).optional(),
  actorRole: z.string().optional(),
});

class ApprovalsController {
  /**
   * List all approvals
   * GET /approvals
   */
  list = [
    validateQuery(filterQuerySchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { mappingId, decision, actorRole } = req.query as any;
        const approvals = await approvalService.findAll({ mappingId, decision, actorRole });
        sendSuccess(res, approvals);
      } catch (error: any) {
        sendError(res, error.message, 500);
      }
    },
  ];

  /**
   * Get approval by ID
   * GET /approvals/:id
   */
  async get(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const approval = await approvalService.findById(id);

      if (!approval) {
        sendNotFound(res, 'Approval not found');
        return;
      }

      sendSuccess(res, approval);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Create approval
   * POST /approvals
   */
  create = [
    validateBody(createApprovalSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        // Inject actor ID from authenticated user
        const approval = await approvalService.create({
          ...req.body,
          actorId: req.user?.userId,
        });
        sendCreated(res, approval, 'Approval created successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Get approvals by mapping
   * GET /approvals/mapping/:mappingId
   */
  async getByMapping(req: Request, res: Response): Promise<void> {
    try {
      const { mappingId } = req.params;
      const approvals = await approvalService.findByMappingId(mappingId);
      sendSuccess(res, approvals);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get approval statistics
   * GET /approvals/stats
   */
  async getStats(_req: Request, res: Response): Promise<void> {
    try {
      const stats = await approvalService.getStats();
      sendSuccess(res, stats);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }
}

export default new ApprovalsController();