import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { toStaticUrl } from '@/api/urls'
import { SERVER_URL } from '@/api/dockerenv'

export const AuthApi = createApi({
  reducerPath: 'AuthApi',
  baseQuery: fetchBaseQuery({ baseUrl: SERVER_URL }), // TODO: docker env
  endpoints: (build) => ({

    register: build.mutation<void, {username: string, password: string}>({
        query: ({username, password}) => ({
            url: `/auth/register`,
            method: "POST",
            body: { username, password },
        }),
    }),

    login: build.mutation<void, {username: string, password: string}>({
        query: ({username, password}) => ({
            url: `/auth/login`,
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