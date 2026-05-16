import { Request, Response } from 'express';
import { z } from 'zod';
import loiService from '../services/lois.service';
import { sendSuccess, sendCreated, sendError, sendNotFound } from '../utils/response';
import { validateBody, validateQuery } from '../middleware/validation.middleware';
import { LOIStatus } from 'shared';

// Validation schemas
const createLOISchema = z.object({
  candidateId: z.string().min(1, 'Candidate ID is required'),
  requirementId: z.string().uuid().optional(),
  mappingId: z.string().uuid().optional(),
  sentAt: z.string().datetime().optional(),
  documentUrl: z.string().url().optional(),
  status: z.nativeEnum(LOIStatus).optional(),
});

const updateLOISchema = z.object({
  sentAt: z.string().datetime().optional(),
  signedAt: z.string().datetime().optional(),
  documentUrl: z.string().url().optional(),
  status: z.nativeEnum(LOIStatus).optional(),
});

const markSignedSchema = z.object({
  signedAt: z.string().datetime().optional(),
});

const filterQuerySchema = z.object({
  candidateId: z.string().optional(),
  requirementId: z.string().uuid().optional(),
  mappingId: z.string().uuid().optional(),
  status: z.nativeEnum(LOIStatus).optional(),
});

class LOIsController {
  /**
   * List all LOIs
   * GET /lois
   */
  list = [
    validateQuery(filterQuerySchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { candidateId, requirementId, mappingId, status } = req.query as any;
        const lois = await loiService.findAll({ candidateId, requirementId, mappingId, status });
        sendSuccess(res, lois);
      } catch (error: any) {
        sendError(res, error.message, 500);
      }
    },
  ];

  /**
   * Get LOI by ID
   * GET /lois/:id
   */
  async get(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const loi = await loiService.findById(id);

      if (!loi) {
        sendNotFound(res, 'LOI not found');
        return;
      }

      sendSuccess(res, loi);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Create LOI
   * POST /lois
   */
  create = [
    validateBody(createLOISchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const loi = await loiService.create(req.body);
        sendCreated(res, loi, 'LOI created successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Update LOI
   * PATCH /lois/:id
   */
  update = [
    validateBody(updateLOISchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const loi = await loiService.update(id, req.body);

        if (!loi) {
          sendNotFound(res, 'LOI not found');
          return;
        }

        sendSuccess(res, loi, 200, 'LOI updated successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Mark LOI as signed
   * POST /lois/:id/sign
   */
  markSigned = [
    validateBody(markSignedSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const { signedAt } = req.body;
        const loi = await loiService.markSigned(id, signedAt);

        if (!loi) {
          sendNotFound(res, 'LOI not found');
          return;
        }

        sendSuccess(res, loi, 200, 'LOI marked as signed');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Delete LOI
   * DELETE /lois/:id
   */
  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await loiService.delete(id);
      sendSuccess(res, null, 200, 'LOI deleted successfully');
    } catch (error: any) {
      sendError(res, error.message, error.statusCode || 500);
    }
  }

  /**
   * Get LOIs by candidate
   * GET /lois/candidate/:candidateId
   */
  async getByCandidate(req: Request, res: Response): Promise<void> {
    try {
      const { candidateId } = req.params;
      const lois = await loiService.findByCandidateId(candidateId);
      sendSuccess(res, lois);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get LOIs by requirement
   * GET /lois/requirement/:requirementId
   */
  async getByRequirement(req: Request, res: Response): Promise<void> {
    try {
      const { requirementId } = req.params;
      const lois = await loiService.findByRequirementId(requirementId);
      sendSuccess(res, lois);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get LOI statistics
   * GET /lois/stats
   */
  async getStats(_req: Request, res: Response): Promise<void> {
    try {
      const stats = await loiService.getStats();
      sendSuccess(res, stats);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }
}

export default new LOIsController();