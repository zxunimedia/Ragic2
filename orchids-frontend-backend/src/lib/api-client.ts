// API Client for Edge Function Gateway
const API_GATEWAY_URL = 'https://mtgengdfcipytcxkbjvp.supabase.co/functions/v1/api-gateway';

interface ApiRequestOptions {
  endpoint: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  params?: Record<string, any>;
  body?: any;
}

export async function apiRequest<T = any>({ endpoint, method = 'GET', params, body }: ApiRequestOptions): Promise<T> {
  const response = await fetch(API_GATEWAY_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ endpoint, method, params, body })
  });
  
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }
  
  return response.json();
}

// Convenience methods
export const api = {
  carousel: {
    list: () => apiRequest({ endpoint: 'carousel', method: 'GET' }),
  },
  projects: {
    list: () => apiRequest({ endpoint: 'projects', method: 'GET' }),
    create: (data: any) => apiRequest({ endpoint: 'projects', method: 'POST', body: data }),
  },
  contacts: {
    list: (params?: { type?: string; search?: string }) => apiRequest({ endpoint: 'contacts', method: 'GET', params }),
    get: (id: string) => apiRequest({ endpoint: 'contacts/:id', method: 'GET', params: { id } }),
    create: (data: any) => apiRequest({ endpoint: 'contacts', method: 'POST', body: data }),
    update: (id: string, data: any) => apiRequest({ endpoint: 'contacts/:id', method: 'PUT', params: { id }, body: data }),
    delete: (id: string) => apiRequest({ endpoint: 'contacts/:id', method: 'DELETE', params: { id } }),
  },
  lands: {
    list: () => apiRequest({ endpoint: 'lands', method: 'GET' }),
    get: (id: string) => apiRequest({ endpoint: 'lands/:id', method: 'GET', params: { id } }),
    create: (data: any) => apiRequest({ endpoint: 'lands', method: 'POST', body: data }),
    update: (id: string, data: any) => apiRequest({ endpoint: 'lands/:id', method: 'PUT', params: { id }, body: data }),
    delete: (id: string) => apiRequest({ endpoint: 'lands/:id', method: 'DELETE', params: { id } }),
  },
  fieldVisits: {
    list: (params?: { customer_id?: string }) => apiRequest({ endpoint: 'field-visits', method: 'GET', params }),
    get: (id: string) => apiRequest({ endpoint: 'field-visits/:id', method: 'GET', params: { id } }),
    create: (data: any) => apiRequest({ endpoint: 'field-visits', method: 'POST', body: data }),
    update: (id: string, data: any) => apiRequest({ endpoint: 'field-visits/:id', method: 'PUT', params: { id }, body: data }),
    delete: (id: string) => apiRequest({ endpoint: 'field-visits/:id', method: 'DELETE', params: { id } }),
    photos: {
      list: (visitId: string) => apiRequest({ endpoint: 'field-visits/:id/photos', method: 'GET', params: { id: visitId } }),
      create: (visitId: string, data: any) => apiRequest({ endpoint: 'field-visits/:id/photos', method: 'POST', params: { id: visitId }, body: data }),
      delete: (visitId: string, photoId: string) => apiRequest({ endpoint: 'field-visits/:id/photos', method: 'DELETE', params: { id: visitId, photo_id: photoId } }),
    }
  },
  packaging: {
    list: () => apiRequest({ endpoint: 'packaging', method: 'GET' }),
    get: (id: string) => apiRequest({ endpoint: 'packaging/:id', method: 'GET', params: { id } }),
    create: (data: any) => apiRequest({ endpoint: 'packaging', method: 'POST', body: data }),
    update: (id: string, data: any) => apiRequest({ endpoint: 'packaging/:id', method: 'PUT', params: { id }, body: data }),
    delete: (id: string) => apiRequest({ endpoint: 'packaging/:id', method: 'DELETE', params: { id } }),
  },
  products: {
    list: () => apiRequest({ endpoint: 'products', method: 'GET' }),
  },
  services: {
    list: () => apiRequest({ endpoint: 'services', method: 'GET' }),
  },
  news: {
    list: () => apiRequest({ endpoint: 'news', method: 'GET' }),
  },
  budgetItems: {
    list: (projectId: string) => apiRequest({ endpoint: 'budget-items', method: 'GET', params: { project_id: projectId } }),
    create: (data: any) => apiRequest({ endpoint: 'budget-items', method: 'POST', body: data }),
    update: (id: string, data: any) => apiRequest({ endpoint: 'budget-items/:id', method: 'PUT', params: { id }, body: data }),
    delete: (id: string) => apiRequest({ endpoint: 'budget-items/:id', method: 'DELETE', params: { id } }),
  },
  monthlyReports: {
    list: (projectId: string) => apiRequest({ endpoint: 'monthly-reports', method: 'GET', params: { project_id: projectId } }),
  },
  budgetDropdown: {
    get: (projectId: string) => apiRequest({ endpoint: 'budget-dropdown', method: 'GET', params: { project_id: projectId } }),
  },
  budgetReport: {
    get: (projectId: string) => apiRequest({ endpoint: 'budget-report', method: 'GET', params: { project_id: projectId } }),
  },
};
