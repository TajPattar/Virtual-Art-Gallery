// https://subhranil2605.medium.com/mastering-cache-management-with-providestags-in-redux-toolkit-query-rtk-query-c9deec36b550
// https://redux-toolkit.js.org/rtk-query/overview

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { User } from '@/api/utils'

export const UsersApi = createApi({
    reducerPath: 'UsersApi',
    // TODO: change to server url
    baseQuery: fetchBaseQuery({ baseUrl: 'http://localhost:5000/api/' }),
    tagTypes: ["User"],
    endpoints: (builder) => ({
        getUserDetailsById: builder.query<User, string>({
            query: (id) => `users/${id}`,
            providesTags: (result, error, id) => [{ type: 'User', id }],
        }),
        getUserImagesById: builder.query<User, string>({
            query: (id) => `users/${id}/images`,
            providesTags: (result, error, id) => [{ type: 'User', id }],
        }),
        getUserFavouriteImagesById: builder.query<User, string>({
            query: (id) => `users/${id}/favorite-images`,
            providesTags: (result, error, id) => [{ type: 'User', id }],
        }),
        getUserPlatformImagesById: builder.query<User, string>({
            query: (id) => `users/${id}/platform-images`,
            providesTags: (result, error, id) => [{ type: 'User', id }],
        }),
        getUserGalleriesById: builder.query<User, string>({
            query: (id) => `users/${id}/galleries`,
            providesTags: (result, error, id) => [{ type: 'User', id }],
        }),
        getUserFavouriteGalleriesById: builder.query<User, string>({
            query: (id) => `users/${id}/favorite-galleries`,
            providesTags: (result, error, id) => [{ type: 'User', id }],
        }),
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
    useGetUserImagesByIdQuery,
    useGetUserFavouriteImagesByIdQuery,
    useGetUserPlatformImagesByIdQuery,
    useGetUserGalleriesByIdQuery,
    useGetUserFavouriteGalleriesByIdQuery,
    useUpdateUserDetailsMutation,
} = UsersApi