import { BaseQueryFn, createApi, FetchArgs, fetchBaseQuery, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { SERVER_URL } from '@/api/dockerenv';
import { userLoggedOut } from '@/features/auth/authslice';
import Cookies from 'js-cookie';
import { Mutex } from 'async-mutex'

// https://redux-toolkit.js.org/rtk-query/usage/customizing-queries#preventing-multiple-unauthorized-errors
const mutex = new Mutex()

const baseQuery = fetchBaseQuery({
  baseUrl: SERVER_URL,
  credentials: 'include',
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
    const expiryTime = parseInt(accessExpiresAt)
    if (!isNaN(expiryTime) && now >= expiryTime - bufferMs) {
      if (!mutex.isLocked()) {
        const release = await mutex.acquire()
        try {
          await baseQuery({ url: '/auth/refresh', method: 'POST' }, api, extraOptions)
        } finally {
          release()
        }
      }
    }
  }

  await mutex.waitForUnlock()
  let result = await baseQuery(args, api, extraOptions);

  const currentUrl = typeof args === 'string' ? args : args.url;
  console.log('API call result:', { endpoint: currentUrl, status: result.error?.status, errorData: result.error?.data });

  // reactive
  if (result.error?.status === 401) {
    if (!mutex.isLocked()) {
      const release = await mutex.acquire()
      try {
        if (currentUrl.includes('/auth/refresh')) {
          api.dispatch(userLoggedOut());
          if (typeof window !== 'undefined') {
            window.location.href = '/login?expired=true';
          }
          return result;
        }

        const refreshResult = await baseQuery({ url: '/auth/refresh', method: 'POST' }, api, extraOptions);

        if (refreshResult.data) {
          result = await baseQuery(args, api, extraOptions);
        } else {
          api.dispatch(userLoggedOut());
          // if (typeof window !== 'undefined') {
          //   window.location.href = '/login?expired=true';
          // }
        }
      } finally {
        release()
      }
    } else {
      await mutex.waitForUnlock()
      result = await baseQuery(args, api, extraOptions);
    }
  }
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