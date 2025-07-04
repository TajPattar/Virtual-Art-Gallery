import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { toStaticUrl } from '@/api/urls'
import { SERVER_URL } from '@/api/dockerenv'
import { User } from './authslice'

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
  baseQuery: fetchBaseQuery({ baseUrl: "http://localhost:5001" }), // TODO: docker env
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
  }),
})

export const {
  useRegisterMutation,
  useLoginMutation
} = AuthApi