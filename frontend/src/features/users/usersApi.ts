import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { User } from '@/api/utils'
import { toStaticUrl } from '@/api/urls'
import { SERVER_URL } from '@/api/dockerenv'

export const UsersApi = createApi({
    reducerPath: 'UsersApi',
    // TODO: change to server url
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
        // TODO: get galleries and favourite galleries
        // getGalleriesByUserId
        // getFavoriteGalleriesByUserId
        updateUserDetails: builder.mutation<User, { userId: string; changes: Partial<User> }>({
            query: ({ userId, changes }) => ({
                url: `users/${userId}`,
                method: 'PATCH',
                body: changes,
            }),
            invalidatesTags: (result, error, arg) => [{ type: 'User', id: arg.userId }],
        }),
    }),
})

export const {
    useGetUserDetailsByIdQuery,
    useUpdateUserDetailsMutation,
} = UsersApi