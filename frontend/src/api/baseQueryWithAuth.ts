import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import type { RootState } from '@/app/store';
import { SERVER_URL } from '@/api/dockerenv';
import { userLoggedOut } from '@/features/auth/authslice';
import { toast } from 'react-toastify';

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
    api.dispatch(userLoggedOut());

    toast("Your session has expired. Please login again.", { type: "error" });
    
    setTimeout(() => {
      window.location.href = '/login';
    }, 750); // delay to ensure toast is rendered

    // setTimeout(() => {
    //   toast("Your session has expired. Please login again.", { type: "error" });
    // }, 1000);
  }
  
  return result;
};