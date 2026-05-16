import { Request, Response } from 'express';
import { z } from 'zod';
import candidateService from '../services/candidate.service';
import { sendSuccess, sendCreated, sendError, sendNotFound, sendBadRequest } from '../utils/response';
import { validateBody, validateQuery } from '../middleware/validation.middleware';
import { CandidateStatus } from 'shared';

// Validation schemas
const createCandidateSchema = z.object({
  coeId: z.coerce.number().min(1, 'COE ID is required'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email format'),
  phone: z.string().min(10, 'Invalid phone number'),
  graduationYear: z.coerce.number().min(2020).max(2030),
  stream: z.string().min(1, 'Stream is required'),
  skills: z.array(z.string()).min(1, 'At least one skill is required'),
  resumeLink: z.string().optional(),
  cgpa: z.coerce.number().min(0).max(10).optional(),
  availabilityDate: z.string().optional(),
});

const updateCandidateSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  phone: z.string().min(10).optional(),
  coeId: z.coerce.number().min(1).optional(),
  graduationYear: z.coerce.number().min(2020).max(2030).optional(),
  stream: z.string().optional(),
  skills: z.array(z.string()).optional(),
  cgpa: z.coerce.number().min(0).max(10).optional(),
  status: z.enum(['Selected', 'Proposed', 'Mapped', 'Discussed', 'LOI Sent', 'LOI Signed', 'CFP Started', 'Dropped']).optional(),
  availabilityDate: z.string().optional(),
});

const filterQuerySchema = z.object({
  coeId: z.string().optional(),
  status: z.string().optional(),
  search: z.string().optional(),
  page: z.coerce.number().min(1).optional().default(1),
  limit: z.coerce.number().min(1).max(100).optional().default(50),
});

class CandidateController {
  /**
   * List candidates with filtering
   * GET /candidates
   */
  list = [
    validateQuery(filterQuerySchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { coeId, status, search, page, limit } = req.query as any;
        const result = await candidateService.findAll({ coeId, status, search }, page, limit);
        sendSuccess(res, result.data, 200, 'Candidates retrieved successfully');
      } catch (error: any) {
        sendError(res, error.message, 500);
      }
    },
  ];

  /**
   * Get candidate by ID
   * GET /candidates/:id
   */
  async get(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const candidate = await candidateService.findById(id);

      if (!candidate) {
        sendNotFound(res, 'Candidate not found');
        return;
      }

      sendSuccess(res, candidate);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Create a new candidate
   * POST /candidates
   */
  create = [
    validateBody(createCandidateSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const candidate = await candidateService.create(req.body);
        sendCreated(res, candidate, 'Candidate created successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Update candidate
   * PATCH /candidates/:id
   */
  update = [
    validateBody(updateCandidateSchema),
    async (req: Request, res: Response): Promise<void> => {
      try {
        const { id } = req.params;
        const candidate = await candidateService.update(id, req.body);

        if (!candidate) {
          sendNotFound(res, 'Candidate not found');
          return;
        }

        sendSuccess(res, candidate, 200, 'Candidate updated successfully');
      } catch (error: any) {
        sendError(res, error.message, error.statusCode || 500);
      }
    },
  ];

  /**
   * Bulk import candidates
   * POST /candidates/import
   */
  async import(req: Request, res: Response): Promise<void> {
    try {
      const candidates = req.body.candidates || req.body;

      if (!Array.isArray(candidates)) {
        sendBadRequest(res, 'Expected an array of candidates');
        return;
      }

      const result = await candidateService.bulkImport(candidates);
      sendSuccess(res, result, 200, 'Bulk import completed');
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Delete candidate
   * DELETE /candidates/:id
   */
  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const deleted = await candidateService.delete(id);

      if (!deleted) {
        sendNotFound(res, 'Candidate not found');
        return;
      }

      sendSuccess(res, null, 200, 'Candidate deleted successfully');
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  // ─── Internal API Endpoints (for cross-service calls) ─────────────────────────

  /**
   * Get candidate statistics
   * GET /candidates/stats
   */
  async getStats(_req: Request, res: Response): Promise<void> {
    try {
      const stats = await candidateService.getStats();
      sendSuccess(res, stats);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Get candidates by IDs (internal)
   * POST /internal/candidates/bulk
   */
  async bulkGet(req: Request, res: Response): Promise<void> {
    try {
      const { ids } = req.body;

      if (!Array.isArray(ids)) {
        sendBadRequest(res, 'Expected an array of IDs');
        return;
      }

      const candidates = await candidateService.findByIds(ids);
      sendSuccess(res, candidates);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  /**
   * Update candidate status (internal)
   * PATCH /internal/candidates/:id/status
   */
  async updateStatusInternal(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status) {
        sendBadRequest(res, 'Status is required');
        return;
      }

      const candidate = await candidateService.updateStatus(id, status as CandidateStatus);

      if (!candidate) {
        sendNotFound(res, 'Candidate not found');
        return;
      }

      sendSuccess(res, candidate, 200, 'Status updated successfully');
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }
}

export default new CandidateController();