import axios, { AxiosInstance } from 'axios';
import config from '../config';
import logger from '../utils/logger';

interface Candidate {
  id: string;
  coeId: string;
  name: string;
  email: string;
  phone: string;
  graduationYear: number;
  stream: string;
  skills: string[];
  resumeLink?: string;
  cgpa: number;
  status: string;
  externalKey: string;
  availabilityDate: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

interface HiringDrive {
  id: string;
  coeId: string;
  driveName: string;
  date: string;
  venue?: string;
  techCovered: string[];
  coordinatorId?: string;
  notes?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface CFPEnrollment {
  id: string;
  candidateId: string;
  coeId: string;
  requirementId: string;
  startedAt: string;
  status: string;
  createdAt: string;
}

class HiringDriveClientService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: config.services.hiringDriveServiceUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'X-Service-Auth': config.services.serviceAuthToken,
      },
    });

    // Add response interceptor for logging
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        logger.error('Hiring Drive Service API error:', {
          url: error.config?.url,
          status: error.response?.status,
          message: error.message,
        });
        return Promise.reject(error);
      }
    );
  }

  /**
   * Get candidate by ID
   */
  async getCandidateById(candidateId: string): Promise<Candidate | null> {
    try {
      const response = await this.client.get(`/api/internal/candidates/${candidateId}`);
      return response.data.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }

  /**
   * Get multiple candidates by IDs (bulk)
   */
  async getCandidatesByIds(candidateIds: string[]): Promise<Candidate[]> {
    try {
      const response = await this.client.post('/api/internal/candidates/bulk', {
        candidateIds,
      });
      return response.data.data;
    } catch (error: any) {
      logger.error('Failed to fetch candidates in bulk:', error.message);
      return [];
    }
  }

  /**
   * Update candidate status
   */
  async updateCandidateStatus(
    candidateId: string,
    status: string
  ): Promise<Candidate | null> {
    try {
      const response = await this.client.patch(
        `/api/internal/candidates/${candidateId}/status`,
        { status }
      );
      return response.data.data;
    } catch (error: any) {
      logger.error('Failed to update candidate status:', error.message);
      return null;
    }
  }

  /**
   * Get hiring drive by ID
   */
  async getHiringDriveById(driveId: string): Promise<HiringDrive | null> {
    try {
      const response = await this.client.get(`/api/hiring-drives/${driveId}`);
      return response.data.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }

  /**
   * Get CFP enrollment by candidate ID
   */
  async getCFPEnrollmentByCandidate(candidateId: string): Promise<CFPEnrollment[] | null> {
    try {
      const response = await this.client.get(
        `/api/cfp-enrollments/candidate/${candidateId}`
      );
      return response.data.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }

  /**
   * Search candidates
   */
  async searchCandidates(query: {
    search?: string;
    status?: string;
    coeId?: string;
    limit?: number;
  }): Promise<Candidate[]> {
    try {
      const response = await this.client.get('/api/internal/candidates', {
        params: query,
      });
      return response.data.data;
    } catch (error: any) {
      logger.error('Failed to search candidates:', error.message);
      return [];
    }
  }

  /**
   * Get candidate statistics from Hiring Drive Service
   */
  async getCandidateStats(): Promise<{
    total: number;
    byStatus: Record<string, number>;
    byCoe: Record<string, number>;
  } | null> {
    try {
      const response = await this.client.get('/api/internal/candidates/stats');
      return response.data.data;
    } catch (error: any) {
      logger.error('Failed to fetch candidate stats:', error.message);
      return null;
    }
  }
}

export default new HiringDriveClientService();