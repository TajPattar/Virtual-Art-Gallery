import { injectStaticUrlToUser, toStaticUrl } from '@/api/urls'
import { User } from '@/api/utils';
import { api } from '@/api/api';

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

export const AuthApi = api.injectEndpoints({
    endpoints: (build) => ({
        register: build.mutation<AuthResponse, AuthRequest>({
            query: ({ username, password }) => ({
                url: `/auth/register`,
                method: "POST",
                body: { username, password },
            }),
            transformResponse: (response: AuthResponse): AuthResponse => ({
                ...response,
                user: injectStaticUrlToUser(response.user)
            }),
            invalidatesTags: (result) => [{ type: 'User', id: "SEARCH_LIST_USER" }],
        }),

        login: build.mutation<AuthResponse, AuthRequest>({
            query: ({ username, password }) => ({
                url: `/auth/login`,
                method: "POST",
                body: { username, password },
            }),
            transformResponse: (response: AuthResponse): AuthResponse => ({
                ...response,
                user: injectStaticUrlToUser(response.user)
            })
        }),

        verifyToken: build.query<{ valid: boolean; jwtUserPayload: JwtUserPayload }, void>({
            query: () => ({
                url: `/auth/verify`,
                method: "GET",
            }),
        }),
    }),
    overrideExisting: false
})

export const {
    useRegisterMutation,
    useLoginMutation,
    useVerifyTokenQuery
} = AuthApi