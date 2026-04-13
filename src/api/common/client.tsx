import { Env } from '@env';
import axios, { type InternalAxiosRequestConfig } from 'axios';

import { useAuth } from '@/lib';
import { useCurrentUser } from '@/lib/stores/use-current-user';

const publicRoutes = [
  'verify-otp',
  'send-otp',
  'login',
  'refresh',
  'forgot-password',
  'reset-password-otp',
];

const api = axios.create({
  baseURL: Env.API_URL,
  timeout: 20000,
});

// Request interceptor - attach access token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const { token } = useAuth.getState();

    // Extract the path from the URL (remove baseURL if present)
    const urlPath = config.url?.replace(config.baseURL || '', '');

    // Check if the request is to a public route
    const isPublicRoute = publicRoutes.some((route) =>
      urlPath?.startsWith(route)
    );

    // Only attach token if not a public route
    if (!isPublicRoute && token?.access) {
      config.headers.Authorization = `Bearer ${token.access}`;

      // Inform the backend which profile the user is currently acting as.
      // The guard validates this header against the user's real profiles.
      const { activeProfileId } = useCurrentUser.getState();
      if (activeProfileId) {
        config.headers['X-Active-Profile'] = activeProfileId;
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

//request/response logging in development
if (__DEV__) {
  api.interceptors.request.use((request) => {
    console.log('🚀 Request:', {
      method: request.method?.toUpperCase(),
      url: request.url,
      headers: request.headers,
    });
    return request;
  });

  api.interceptors.response.use(
    (response) => {
      console.log(
        `✅ ${response.status} Response[${response.config.url}]: `,
        response.data.data
      );
      return response;
    },
    (error) => {
      console.log(
        `❌ ${error.response.status} Error [${error.response.config.url}]: `,
        {
          message: error.message,
          data: error.response?.data,
        }
      );
      return Promise.reject(error);
    }
  );
}

export default api;
