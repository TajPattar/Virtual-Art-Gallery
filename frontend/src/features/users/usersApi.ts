import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { User } from '@/api/utils'
import { toStaticUrl } from '@/api/urls'
import { SERVER_URL } from '@/api/dockerenv'

export const UsersApi = createApi({
    reducerPath: 'UsersApi',
    baseQuery: fetchBaseQuery({ baseUrl: SERVER_URL }),
    tagTypes: ["User"],
    endpoints: (builder) => ({
        getUserDetailsById: builder.query<User, string>({
            query: (id) => `users/${id}`,
            transformResponse: (response: User): User => ({
            ...response,
            image: toStaticUrl(response.image)
            }),
            providesTags: (result, error, id) => [{ type: 'User', id }],
        }),
        updateUserDetails: builder.mutation<User, { userId: string; changes: FormData, token: String | null }>({
            query: ({ userId, changes, token }) => ({
                url: `users/${userId}`,
                method: 'PATCH',
                body: changes,
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            }),
            invalidatesTags: (result, error, arg) => [{ type: 'User', id: arg.userId }],
        }),
    }),
})

export const {
    useGetUserDetailsByIdQuery,
    useUpdateUserDetailsMutation,
} = UsersApi