'use client';

import { useEffect } from 'react';

const API_GATEWAY_URL = 'https://mtgengdfcipytcxkbjvp.supabase.co/functions/v1/api-gateway';

export function FetchInterceptor() {
  useEffect(() => {
    const originalFetch = window.fetch;
    
    window.fetch = async function(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : (input as Request).url;
      
      if (url.startsWith('/api/')) {
        const apiPath = url.replace('/api/', '');
        const pathParts = apiPath.split('?');
        const basePath = pathParts[0];
        const queryString = pathParts[1] || '';
        
        const params: Record<string, string> = {};
        if (queryString) {
          queryString.split('&').forEach(pair => {
            const [key, value] = pair.split('=');
            params[key] = decodeURIComponent(value || '');
          });
        }
        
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
        
        const method = (init?.method || 'GET').toUpperCase();
        let body: any = undefined;
        if (init?.body) {
          try { body = JSON.parse(init.body as string); } catch { body = init.body; }
        }
        
        return originalFetch(API_GATEWAY_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint, method, params, body })
        });
      }
      
      return originalFetch(input, init);
    };
    
    return () => { window.fetch = originalFetch; };
  }, []);
  
  return null;
}
