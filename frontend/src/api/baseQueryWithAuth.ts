import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import type { RootState } from '@/app/store';
import { SERVER_URL } from '@/api/dockerenv';
import { userLoggedOut, userLoggedIn } from '@/features/auth/authslice';
import { toast } from 'react-toastify';

// Simple flag to prevent multiple refresh attempts
let isRefreshing = false;

const baseQuery = fetchBaseQuery({
  baseUrl: SERVER_URL,
  credentials: 'include', // Sends httpOnly cookies automatically
  prepareHeaders: (headers, { getState }) => {
    headers.set('Content-Type', 'application/json');
    
    // Add access token to Authorization header if available
    const token = (getState() as RootState).auth.token;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    
    return headers;
  },
});

export const baseQueryWithAuth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);
  
  // If we get a 401 and we're not already refreshing, try to refresh the token
  if (result.error && result.error.status === 401 && !isRefreshing) {
    isRefreshing = true;
    
    try {
      // Attempt to refresh the token
      const refreshResult = await baseQuery(
        { url: '/auth/refresh', method: 'POST' },
        api,
        extraOptions
      );

      if (refreshResult.data) {
        // Refresh successful - update user and token in Redux
        const { user, token } = refreshResult.data as any;
        api.dispatch(userLoggedIn({ user, token }));
        
        // Retry the original request
        result = await baseQuery(args, api, extraOptions);
        
      } else {
        // Refresh failed - log out user
        api.dispatch(userLoggedOut());
        toast.error('Session expired. Please log in again.');
        window.location.href = '/login?expired=true';
      }
    } catch (refreshError) {
      // Refresh request failed
      api.dispatch(userLoggedOut());
      toast.error('Session expired. Please log in again.');
      window.location.href = '/login?expired=true';
    } finally {
      isRefreshing = false;
    }
  }
  
  return result;
};