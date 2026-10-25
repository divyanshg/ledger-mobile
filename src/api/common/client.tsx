import { Env } from '@env';
import axios, { type InternalAxiosRequestConfig } from 'axios';

import { useAuth } from '@/lib';
import { getDeviceId } from '@/lib/device-id';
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

const REFRESH_THRESHOLD_MS = 60_000; // refresh 60s before expiry

// Deduplicate concurrent refresh calls
let refreshPromise: Promise<any> | null = null;

function doRefresh(refreshTokenValue: string) {
  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${Env.API_URL}/auth/refresh`, {
        refresh_token: refreshTokenValue,
        device_id: getDeviceId(),
      })
      .then((res) => res.data.data)
      .catch(() => null)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

// Request interceptor - attach access token + proactive refresh
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    config.headers["X-Platform"] = "mobile";

    const { token, signIn, signOut } = useAuth.getState();

    // Extract the path from the URL (remove baseURL if present)
    const urlPath = config.url?.replace(config.baseURL || '', '');

    // Check if the request is to a public route
    const isPublicRoute = publicRoutes.some((route) =>
      urlPath?.startsWith(route)
    );

    if (!isPublicRoute && token?.access) {
      // Proactive refresh: if access token is near expiry, refresh before sending
      if (
        token.refresh &&
        token.expiresAt &&
        token.expiresAt - Date.now() < REFRESH_THRESHOLD_MS
      ) {
        const data = await doRefresh(token.refresh);
        if (data) {
          signIn({
            access: data.access_token,
            refresh: data.refresh_token,
            expiresAt: Date.now() + (data.expires_in ?? 900) * 1000,
          });
          config.headers.Authorization = `Bearer ${data.access_token}`;
        } else {
          signOut();
        }
      } else {
        config.headers.Authorization = `Bearer ${token.access}`;
      }

      const { activeProfileId, activeAgentAdminId } = useCurrentUser.getState();
      if (activeProfileId) {
        config.headers['X-Active-Profile'] = activeProfileId;
      }
      if (activeAgentAdminId) {
        config.headers['X-Active-Admin-Id'] = activeAgentAdminId;
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Fallback: refresh token on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry
    ) {
      const urlPath = originalRequest.url?.replace(originalRequest.baseURL || '', '');
      if (urlPath?.startsWith('auth/refresh') || urlPath?.startsWith('auth/login')) {
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      const { token, signIn, signOut } = useAuth.getState();
      if (!token?.refresh) {
        signOut();
        return Promise.reject(error);
      }

      const data = await doRefresh(token.refresh);
      if (data) {
        signIn({
          access: data.access_token,
          refresh: data.refresh_token,
          expiresAt: Date.now() + (data.expires_in ?? 900) * 1000,
        });
        originalRequest.headers.Authorization = `Bearer ${data.access_token}`;
        return api(originalRequest);
      } else {
        signOut();
        return Promise.reject(error);
      }
    }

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
