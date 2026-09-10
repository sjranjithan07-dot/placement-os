/**
 * API Service Client Placeholder
 * 
 * FRONTEND-ONLY ARCHITECTURE:
 * This file serves as a strictly typed placeholder contract for future backend integration.
 * In the current phase, all data is served from local mock stores and static sets.
 */

export interface ApiResponse<T> {
  data: T;
  status: number;
  message?: string;
}

export interface ApiError {
  message: string;
  statusCode: number;
  details?: Record<string, unknown>;
}

class ApiService {
  private baseUrl: string;

  constructor(baseUrl = '') {
    this.baseUrl = baseUrl;
  }

  /**
   * Placeholder GET request handler
   */
  async get<T>(endpoint: string, params?: Record<string, string | number>): Promise<ApiResponse<T>> {
    console.debug(`[Frontend Mock API] GET: ${this.baseUrl}${endpoint}`, params);
    throw new Error('Backend integration disabled. Use mock data stores.');
  }

  /**
   * Placeholder POST request handler
   */
  async post<T>(endpoint: string, body?: unknown): Promise<ApiResponse<T>> {
    console.debug(`[Frontend Mock API] POST: ${this.baseUrl}${endpoint}`, body);
    throw new Error('Backend integration disabled. Use mock data stores.');
  }

  /**
   * Placeholder PUT request handler
   */
  async put<T>(endpoint: string, body?: unknown): Promise<ApiResponse<T>> {
    console.debug(`[Frontend Mock API] PUT: ${this.baseUrl}${endpoint}`, body);
    throw new Error('Backend integration disabled. Use mock data stores.');
  }

  /**
   * Placeholder DELETE request handler
   */
  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    console.debug(`[Frontend Mock API] DELETE: ${this.baseUrl}${endpoint}`);
    throw new Error('Backend integration disabled. Use mock data stores.');
  }
}

export const api = new ApiService();
export default api;
