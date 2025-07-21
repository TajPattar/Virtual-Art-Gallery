import { BaseQueryFn, createApi, FetchArgs, fetchBaseQuery, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import type { RootState } from '@/app/store';
import { SERVER_URL } from '@/api/dockerenv';
import { userLoggedOut } from '@/features/auth/authslice';

const baseQuery = fetchBaseQuery({
  baseUrl: SERVER_URL,
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    // Remove token logic since it's now in httpOnly cookie
    // The browser will automatically include the cookie
    return headers;
  },
});

export const baseQueryWithAuth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  // if receive 401, try to refresh the token
  console.log('result.error.data:', JSON.stringify(result.error?.data, null, 2));

  if (
    result.error &&
    result.error.status === 401 &&
    (result.error.data as { message?: string })?.message === 'Expired Token - redirect to login page' // true if the 401 came from authMiddleware, false otherwise.
  ) {
    console.log('Token expired, attempting refresh...');
    
    const refreshResult = await baseQuery(
      { url: '/auth/refresh', method: 'POST' },
      api,
      extraOptions
    );

    if (refreshResult.data) {
      // Token refreshed successfully, retry the original request
      console.log('Token refreshed, retrying original request...');
      result = await baseQuery(args, api, extraOptions);
    } else {
      console.log('Token refresh failed, logging out...');
      api.dispatch(userLoggedOut());
      if (typeof window !== 'undefined') {
        window.location.href = '/login?expired=true';
      }
    }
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