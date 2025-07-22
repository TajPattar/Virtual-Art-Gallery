import { BaseQueryFn, createApi, FetchArgs, fetchBaseQuery, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import type { RootState } from '@/app/store';
import { SERVER_URL } from '@/api/dockerenv';
import { userLoggedOut } from '@/features/auth/authslice';
import Cookies from 'js-cookie';

const baseQuery = fetchBaseQuery({
  baseUrl: SERVER_URL,
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    // Remove token logic since it's now in httpOnly cookie
    // The browser will automatically include the cookie
    return headers;
  },
});

// Fixed baseQueryWithAuth to prevent infinite loops
export const baseQueryWithAuth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  // proactive
  const accessExpiresAt: string | undefined = Cookies.get("authExpiry")
  if (accessExpiresAt) {
    const bufferMs = 60 * 1000
    const now = Date.now()
    if (now >= parseInt(accessExpiresAt) - bufferMs) {
      await baseQuery({ url: '/auth/refresh', method: 'POST' }, api, extraOptions)
    }
  }

  let result = await baseQuery(args, api, extraOptions);

  const currentUrl = typeof args === 'string' ? args : args.url;
  console.log('API call result:', {
    endpoint: currentUrl,
    status: result.error?.status,
    errorData: result.error?.data
  });

  // reactive
  // Only attempt refresh for specific 401 errors from authMiddleware
  if (result.error?.status === 401) {
    console.log('Access token expired, attempting refresh...');

    // Prevent infinite recursion by checking if this is already a refresh request
    if (currentUrl.includes('/auth/refresh')) {
      console.log('Refresh token also expired, logging out...');
      api.dispatch(userLoggedOut());
      if (typeof window !== 'undefined') {
        window.location.href = '/login?expired=true';
      }
      return result;
    }

    const refreshResult = await baseQuery(
      { url: '/auth/refresh', method: 'POST' },
      api,
      extraOptions
    );

    console.log('Refresh attempt result:', {
      success: !!refreshResult.data,
      error: refreshResult.error
    });

    if (refreshResult.data) {
      // Token refreshed successfully, retry the original request
      console.log('Token refreshed successfully, retrying original request...');
      result = await baseQuery(args, api, extraOptions);
    } else {
      console.log('Token refresh failed, logging out...');
      api.dispatch(userLoggedOut());
      // if (typeof window !== 'undefined') {
      //   window.location.href = '/login?expired=true';
      // }
    }
  }
  // TODO: 
  // Handle other 401 errors (like invalid refresh tokens) directly
  else if (result.error?.status === 403 && currentUrl.includes('/auth/refresh')) {
    api.dispatch(userLoggedOut());

    // const currentUrl = typeof args === 'string' ? args : args.url;
    // if (currentUrl.includes('/auth/refresh')) {
    //   console.log('Refresh token invalid/expired, logging out...');
    //   api.dispatch(userLoggedOut());
    //   if (typeof window !== 'undefined') {
    //     window.location.href = '/login?expired=true';
    //   }
    // }
  }

  return result;
};

// inject endpoints to share tags between api
// https://dev.to/forhad96/using-redux-toolkit-query-to-create-an-authentication-api-with-injectendpoints-2h57
// https://redux-toolkit.js.org/rtk-query/usage/code-splitting
export const api = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithAuth,
  tagTypes: ["Image", "Gallery", "User"],
  endpoints: () => ({})
})