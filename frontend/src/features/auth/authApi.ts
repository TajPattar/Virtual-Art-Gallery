import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { injectStaticUrlToUser, toStaticUrl } from '@/api/urls'
import { SERVER_URL } from '@/api/dockerenv'
import type { RootState } from '@/app/store'
import { User } from '@/api/utils';

// Define the response types for your auth endpoints
interface AuthResponse {
    token: string;
    user: User;
}

interface AuthRequest {
    username: string;
    password: string;
}

interface JwtUserPayload {
  userId: string;
  user: string;
  iat: number;
  exp: number;
}

export const AuthApi = createApi({
  reducerPath: 'AuthApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: SERVER_URL, // TODO: docker env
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
            url: `/auth/register`,
            method: "POST",
            body: { username, password },
        }),
        transformResponse: (response: AuthResponse): AuthResponse => ({
            ...response,
            user: {
                ...response.user,
                image: toStaticUrl(response.user.image)
            }
        })}),

    login: build.mutation<AuthResponse, AuthRequest>({
        query: ({username, password}) => ({
            url: `/auth/login`,
            method: "POST",
            body: { username, password },
        }),
        transformResponse: (response: AuthResponse): AuthResponse => ({
            ...response,
            user: {
                ...response.user,
                image: toStaticUrl(response.user.image)
            }
        })}),

    verifyToken: build.query<{ valid: boolean; jwtUserPayload: JwtUserPayload }, void>({
        query: () => ({
            url: `/auth/verify`,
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