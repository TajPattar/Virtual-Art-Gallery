import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { toStaticUrl } from '@/api/urls'
import { SERVER_URL } from '@/api/dockerenv'
import { User } from './authslice'
import type { RootState } from '@/app/store'

// Define the response types for your auth endpoints
interface AuthResponse {
    token: string;
    user: User;
}

interface AuthRequest {
    username: string;
    password: string;
}

export const AuthApi = createApi({
  reducerPath: 'AuthApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: "http://localhost:5001", // TODO: docker env
    prepareHeaders: (headers, { getState }) => {
      // Get token from Redux state
      const token = (getState() as RootState).auth.token
      if (token) {
        headers.set('authorization', `Bearer ${token}`)
      }
      return headers
    },
  }),
  endpoints: (build) => ({

    register: build.mutation<AuthResponse, AuthRequest>({
        query: ({username, password}) => ({
            url: `/api/auth/register`,
            method: "POST",
            body: { username, password },
        }),
    }),

    login: build.mutation<AuthResponse, AuthRequest>({
        query: ({username, password}) => ({
            url: `/api/auth/login`,
            method: "POST",
            body: { username, password },
        }),
    }),

    // Optional: Add a token verification endpoint
    verifyToken: build.query<{ valid: boolean; user?: User }, void>({
        query: () => ({
            url: `/api/auth/protectedroutetest`,
            method: "GET",
        }),
    }),
  }),
})

export const {
  useRegisterMutation,
  useLoginMutation,
  useVerifyTokenQuery
} = AuthApi