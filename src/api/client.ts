export const API_BASE = '/api';

export async function fetchApi<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ success: boolean; message?: string; [key: string]: any }> {
  const token = localStorage.getItem('luxurystay_token');

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await res.json();
    if (!res.ok && !data.message) {
      data.message = `HTTP Error ${res.status}`;
    }
    return data;
  } catch (error: any) {
    return {
      success: false,
      message: error.message || 'Network or connection error',
    };
  }
}
