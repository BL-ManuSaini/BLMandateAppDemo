import { Request, Response } from 'express';
import { z } from 'zod';
import cfpEnrollmentService from '../services/cfp-enrollments.service';
import { sendSuccess, sendCreated, sendError, sendNotFound } from '../utils/response';
import { validateBody, validateQuery } from '../middleware/validation.middleware';

// Validation schemas
const createCFPEnrollmentSchema = z.object({
  candidateId: z.string().min(1, 'Candidate ID is required'),
  coeId: z.string().min(1, 'COE ID is required'),
  requirementId: z.string().min(1, 'Requirement ID is required'),
  startedAt: z.string().datetime().optional(),
  status: z.string().optional(),
});

const updateCFPEnrollmentSchema = z.object({
  startedAt: z.string().datetime().optional(),
  status: z.string().optional(),
});

const filterQuerySchema = z.object({
  candidateId: z.string().optional(),
  coeId: z.string().optional(),
  requirementId: z.string().optional(),
  status: z.string().optional(),
});

class CFPEnrollmentsController {
  /**
   * List all CFP enrollments
   * GET /cfp-enrollments
   */
  list = [
    validateQuery(filterQuerySchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { candidateId, coeId, requirementId, status } = req.query as any;
        const enrollments = await cfpEnrollmentService.findAll({ candidateId, coeId, requirementId, status });
        sendSuccess(res, enrollments);
      } catch (error: any) {
        sendError(res, error.message, 500);
      }
    },
  ];

  /**
   * Get CFP enrollment by ID
   * GET /cfp-enrollments/:id
   */
  async get(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const enrollment = await cfpEnrollmentService.findById(id);

      if (!enrollment) {
        sendNotFound(res, 'CFP enrollment not found');
        return;
      }

      sendSuccess(res, enrollment);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Create CFP enrollment
   * POST /cfp-enrollments
   */
  create = [
    validateBody(createCFPEnrollmentSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const enrollment = await cfpEnrollmentService.create(req.body);
        sendCreated(res, enrollment, 'CFP enrollment created successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Update CFP enrollment
   * PATCH /cfp-enrollments/:id
   */
  update = [
    validateBody(updateCFPEnrollmentSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const enrollment = await cfpEnrollmentService.update(id, req.body);

        if (!enrollment) {
          sendNotFound(res, 'CFP enrollment not found');
          return;
        }

        sendSuccess(res, enrollment, 200, 'CFP enrollment updated successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Delete CFP enrollment
   * DELETE /cfp-enrollments/:id
   */
  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await cfpEnrollmentService.delete(id);
      sendSuccess(res, null, 200, 'CFP enrollment deleted successfully');
    } catch (error: any) {
      sendError(res, error.message, error.statusCode || 500);
    }
  }

  /**
   * Get CFP enrollments by candidate
   * GET /cfp-enrollments/candidate/:candidateId
   */
  async getByCandidate(req: Request, res: Response): Promise<void> {
    try {
      const { candidateId } = req.params;
      const enrollments = await cfpEnrollmentService.findByCandidateId(candidateId);
      sendSuccess(res, enrollments);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get CFP enrollments by COE
   * GET /cfp-enrollments/coe/:coeId
   */
  async getByCoe(req: Request, res: Response): Promise<void> {
    try {
      const { coeId } = req.params;
      const enrollments = await cfpEnrollmentService.findByCoeId(coeId);
      sendSuccess(res, enrollments);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get CFP enrollments by requirement
   * GET /cfp-enrollments/requirement/:requirementId
   */
  async getByRequirement(req: Request, res: Response): Promise<void> {
    try {
      const { requirementId } = req.params;
      const enrollments = await cfpEnrollmentService.findByRequirementId(requirementId);
      sendSuccess(res, enrollments);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get CFP enrollment statistics
   * GET /cfp-enrollments/stats
   */
  async getStats(_req: Request, res: Response): Promise<void> {
    try {
      const stats = await cfpEnrollmentService.getStats();
      sendSuccess(res, stats);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }
}

export default new CFPEnrollmentsController();