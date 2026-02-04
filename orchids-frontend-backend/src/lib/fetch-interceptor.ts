// Global fetch interceptor for API calls
const API_GATEWAY_URL = 'https://mtgengdfcipytcxkbjvp.supabase.co/functions/v1/api-gateway';

const originalFetch = window.fetch;

window.fetch = async function(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
  
  // Intercept /api/* calls
  if (url.startsWith('/api/')) {
    const apiPath = url.replace('/api/', '');
    const pathParts = apiPath.split('?');
    const basePath = pathParts[0];
    const queryString = pathParts[1] || '';
    
    // Parse query params
    const params: Record<string, string> = {};
    if (queryString) {
      queryString.split('&').forEach(pair => {
        const [key, value] = pair.split('=');
        params[key] = decodeURIComponent(value || '');
      });
    }
    
    // Parse path params (e.g., /contacts/123 -> endpoint: contacts/:id, params.id: 123)
    const segments = basePath.split('/');
    let endpoint = segments[0];
    
    if (segments.length > 1) {
      params.id = segments[1];
      endpoint = `${segments[0]}/:id`;
      
      if (segments.length > 2) {
        endpoint = `${segments[0]}/:id/${segments[2]}`;
        if (segments.length > 3) {
          params.appId = segments[3];
        }
      }
    }
    
    // Get method and body
    const method = (init?.method || 'GET').toUpperCase();
    let body: any = undefined;
    if (init?.body) {
      try {
        body = JSON.parse(init.body as string);
      } catch {
        body = init.body;
      }
    }
    
    // Call Edge Function
    const response = await originalFetch(API_GATEWAY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ endpoint, method, params, body })
    });
    
    return response;
  }
  
  // Pass through non-API calls
  return originalFetch(input, init);
};

export {};
