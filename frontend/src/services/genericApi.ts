import api from './api';
import type { AxiosRequestConfig } from 'axios';

export async function callApi<T = any>(url: string, method: AxiosRequestConfig['method'] = 'GET', body?: any, config?: AxiosRequestConfig): Promise<T> {
  try {
    const response = await api({
      url,
      method,
      data: body,
      ...config,
      withCredentials: true 
    });
    // If response contains user, update provider if present in body
    if (response.data?.user && body?.provider) {
      response.data.user.provider = body.provider;
    }
    return response.data;
  } catch (error: any) {
    throw error.response?.data?.error || error.message || 'API call failed';
  }
}
