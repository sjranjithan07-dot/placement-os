/**
 * Small typed HTTP client for the local Placement OS API.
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

export class ApiService {
  private baseUrl: string;

  constructor(baseUrl = '') {
    this.baseUrl = baseUrl;
  }

  private handleUnauthorized(endpoint: string): void {
    const isAuthCall = endpoint.includes('/login') || endpoint.includes('/register');
    if (isAuthCall) {
      return;
    }
    localStorage.removeItem('placement_os_token');
    localStorage.removeItem('career_os_auth');
    localStorage.removeItem('career_os_user');
    localStorage.removeItem('placementos_assessment_logs');
    localStorage.removeItem('placementos_notifications');
    localStorage.removeItem('career_os_journey');
    localStorage.removeItem('onboarding_completed');
    try {
      localStorage.removeItem('placement_auth_storage');
      Object.keys(localStorage).forEach((key) => {
        if (key.includes('onboarding') || key.includes('career_os') || key.includes('placementos_')) {
          localStorage.removeItem(key);
        }
      });
    } catch  {}
    const currentPath = window.location.pathname;
    if (!currentPath.startsWith('/login') && !currentPath.startsWith('/register')) {
      window.location.href = '/login';
    }
  }

  private async request<T>(method: string, endpoint: string, body?: unknown, params?: Record<string, string | number>): Promise<ApiResponse<T>> {
    const url = new URL(`${this.baseUrl}${endpoint}`, window.location.origin);
    Object.entries(params ?? {}).forEach(([key, value]) => url.searchParams.set(key, String(value)));
    const token = localStorage.getItem('placement_os_token');
    const response = await fetch(url.toString(), {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const payload = await response.json().catch(() => null) as ApiResponse<T> | { data?: { error?: ApiError }; message?: string } | null;
    if (!response.ok) {
      if (response.status === 401) {
        this.handleUnauthorized(endpoint);
      }
      const rawPayload = payload as any;
      const detailMsg =
        typeof rawPayload?.detail === 'string'
          ? rawPayload.detail
          : Array.isArray(rawPayload?.detail)
            ? rawPayload.detail.map((d: any) => d.msg || JSON.stringify(d)).join(', ')
            : undefined;
      const error = rawPayload?.data?.error;
      const errorMessage = error?.message || rawPayload?.message || detailMsg || 'Request failed.';
      throw Object.assign(new Error(errorMessage), { statusCode: response.status, details: error?.details || rawPayload?.detail });
    }
    return payload as ApiResponse<T>;
  }

  async get<T>(endpoint: string, params?: Record<string, string | number>): Promise<ApiResponse<T>> {
    return this.request<T>('GET', endpoint, undefined, params);
  }

  /**
   * Placeholder POST request handler
   */
  async post<T>(endpoint: string, body?: unknown): Promise<ApiResponse<T>> {
    return this.request<T>('POST', endpoint, body);
  }

  async postForm<T>(endpoint: string, body: FormData): Promise<ApiResponse<T>> {
    const url = new URL(`${this.baseUrl}${endpoint}`, window.location.origin);
    const token = localStorage.getItem('placement_os_token');
    const response = await fetch(url.toString(), {
      method: 'POST', headers: token ? { Authorization: `Bearer ${token}` } : {}, body,
    });
    const payload = await response.json().catch(() => null) as ApiResponse<T> | { data?: { error?: ApiError }; message?: string } | null;
    if (!response.ok) {
      if (response.status === 401) {
        this.handleUnauthorized(endpoint);
      }
      const rawPayload = payload as any;
      const detailMsg =
        typeof rawPayload?.detail === 'string'
          ? rawPayload.detail
          : Array.isArray(rawPayload?.detail)
            ? rawPayload.detail.map((d: any) => d.msg || JSON.stringify(d)).join(', ')
            : undefined;
      const error = rawPayload?.data?.error;
      const errorMessage = error?.message || rawPayload?.message || detailMsg || 'Request failed.';
      throw Object.assign(new Error(errorMessage), { statusCode: response.status, details: error?.details || rawPayload?.detail });
    }
    return payload as ApiResponse<T>;
  }

  /**
   * Placeholder PUT request handler
   */
  async put<T>(endpoint: string, body?: unknown): Promise<ApiResponse<T>> {
    return this.request<T>('PUT', endpoint, body);
  }

  async patch<T>(endpoint: string, body?: unknown): Promise<ApiResponse<T>> {
    return this.request<T>('PATCH', endpoint, body);
  }

  /**
   * Placeholder DELETE request handler
   */
  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>('DELETE', endpoint);
  }
}

export const api = new ApiService(import.meta.env.VITE_API_URL ?? '');
export default api;
