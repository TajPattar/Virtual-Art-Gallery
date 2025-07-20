import { User } from '../userImages/imagesTypes'
import { toStaticUrl } from '@/api/urls'
import { api } from '@/api/api'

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
    }),
    overrideExisting: false
})

export const {
    useGetUserDetailsByIdQuery,
    useUpdateUserDetailsMutation,
} = UsersApi