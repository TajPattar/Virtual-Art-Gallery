import { User } from '@/api/utils'
import { toStaticUrl } from '@/api/urls'
import { api } from '@/api/api'
import { userProfileUpdated } from '../auth/authslice';

export const UsersApi = api.injectEndpoints({
    endpoints: (builder) => ({
        getUserDetailsById: builder.query<User, string>({
            query: (id) => `users/${id}`,
            transformResponse: (response: User): User => ({
                ...response,
                image: toStaticUrl(response.image)
            }),
            providesTags: (result, error, id) => [{ type: 'User', id }],
        }),
        updateUserDetails: builder.mutation<User, { userId: string; changes: FormData }>({
            query: ({ userId, changes }) => ({
                url: `users/${userId}`,
                method: 'PATCH',
                body: changes,
            }),
            invalidatesTags: (result, error, arg) => [{ type: 'User', id: arg.userId }],
        }),

        updateUserPreferences: builder.mutation<Partial<User>, { userId: string, warnOnPlatformGallery: boolean }>({
            query: ({ userId, ...body }) => ({
                url: `users/${userId}/preferences`,
                method: 'PATCH',
                body,
            }),
            invalidatesTags: (result, error, { userId }) => [{ type: 'User', id: userId }],
            async onQueryStarted({ userId }, { dispatch, queryFulfilled }) {
                try {
                    const { data: updatedUser } = await queryFulfilled;
                    dispatch(userProfileUpdated(updatedUser));
                } catch (error) {
                    console.error('Failed to update user preferences in auth slice:', error);
                }
            },
        }),

    }),
    overrideExisting: false
})

export const {
    useGetUserDetailsByIdQuery,
    useUpdateUserDetailsMutation,
    useUpdateUserPreferencesMutation,
} = UsersApi