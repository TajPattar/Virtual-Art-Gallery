import { BaseQueryFn, createApi, FetchArgs, fetchBaseQuery, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import type { RootState } from '@/app/store';
import { SERVER_URL } from '@/api/dockerenv';
import { userLoggedOut } from '@/features/auth/authslice';

const baseQuery = fetchBaseQuery({
  baseUrl: SERVER_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

export const baseQueryWithAuth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await baseQuery(args, api, extraOptions);

  // If response from backend is 401, automatically logout (on frontend)
  if (result.error && result.error.status === 401) {
    // Dispatch logout action
    api.dispatch(userLoggedOut());

    // Navigate to login page with toast message parameter // toast message will appear after you are redirected to the login page, see the Login.tsx file for details.
    window.location.href = '/login?expired=true';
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