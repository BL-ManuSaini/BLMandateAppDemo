import axios, { AxiosInstance } from 'axios';
import config from '../config';
import logger from '../utils/logger';

interface Requirement {
  id: string;
  mandateId: string;
  companyName: string;
  requirementCode: string;
  techStack: string;
  intakeType: string;
  expLevel: string;
  location: string;
  onboardingDate?: string;
  openPositions: number;
  filledPositions: number;
  status: string;
  targetCoeIds: string[];
  createdAt: string;
  updatedAt: string;
}

interface Mandate {
  id: string;
  clientId: string;
  clientName?: string;
  companyName: string;
  shortName?: string;
  mandateType: string;
  contractRef?: string;
  startDate?: string;
  onboardingDate?: string;
  locations: string[];
  notes?: string;
  status: string;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

interface COE {
  id: string;
  name: string;
  location?: string;
  spoc?: string;
  studentsCount: number;
  createdAt: string;
  updatedAt: string;
}

interface LOI {
  id: string;
  candidateId: string;
  requirementId?: string;
  mappingId?: string;
  sentAt?: string;
  signedAt?: string;
  documentUrl?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

class MandateClientService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: config.services.mandateServiceUrl,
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
        logger.error('Mandate Service API error:', {
          url: error.config?.url,
          status: error.response?.status,
          message: error.message,
        });
        return Promise.reject(error);
      }
    );
  }

  /**
   * Get requirement by ID
   */
  async getRequirementById(requirementId: string): Promise<Requirement | null> {
    try {
      const response = await this.client.get(`/api/requirements/${requirementId}`);
      return response.data.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }

  /**
   * Get COE by ID
   */
  async getCOEById(coeId: string): Promise<COE | null> {
    try {
      const response = await this.client.get(`/api/coes/${coeId}`);
      return response.data.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }

  /**
   * Get mandate by ID
   */
  async getMandateById(mandateId: string): Promise<Mandate | null> {
    try {
      const response = await this.client.get(`/api/mandates/${mandateId}`);
      return response.data.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }

  /**
   * Get LOIs by candidate ID
   */
  async getLOIsByCandidateId(candidateId: string): Promise<LOI[] | null> {
    try {
      const response = await this.client.get(`/api/lois/candidate/${candidateId}`);
      return response.data.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }

  /**
   * Update requirement filled positions
   */
  async updateRequirementFilledPositions(
    requirementId: string,
    filledCount: number
  ): Promise<Requirement | null> {
    try {
      const response = await this.client.patch(
        `/api/requirements/${requirementId}/filled-positions`,
        { filledPositions: filledCount }
      );
      return response.data.data;
    } catch (error: any) {
      logger.error('Failed to update requirement filled positions:', error.message);
      return null;
    }
  }

  /**
   * Get requirement statistics
   */
  async getRequirementStats(): Promise<{
    total: number;
    byStatus: Record<string, number>;
    totalOpenPositions: number;
    totalFilledPositions: number;
  } | null> {
    try {
      const response = await this.client.get('/api/requirements/stats');
      return response.data.data;
    } catch (error: any) {
      logger.error('Failed to fetch requirement stats:', error.message);
      return null;
    }
  }

  /**
   * Get mandate statistics
   */
  async getMandateStats(): Promise<{
    total: number;
    byStatus: Record<string, number>;
  } | null> {
    try {
      const response = await this.client.get('/api/mandates/stats');
      return response.data.data;
    } catch (error: any) {
      logger.error('Failed to fetch mandate stats:', error.message);
      return null;
    }
  }

  /**
   * Get COE statistics
   */
  async getCOEStats(): Promise<{
    total: number;
  } | null> {
    try {
      const response = await this.client.get('/api/coes/stats');
      return response.data.data;
    } catch (error: any) {
      logger.error('Failed to fetch COE stats:', error.message);
      return null;
    }
  }
}

export default new MandateClientService();