import { injectStaticUrlToUser, toStaticUrl } from '@/api/urls'
import { User } from '@/api/utils';
import { api } from '@/api/api';

interface AuthResponse {
    user: User;
    message?: string;
}

interface AuthRequest {
    username: string;
    password: string;
}

interface JwtUserPayload {
    userId: string;
    username: string;
    iat: number;
    exp: number;
}

interface VerifyTokenResponse {
    valid: boolean;
    user?: User;
    jwtUserPayload?: JwtUserPayload;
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

        logout: build.mutation<{ message: string }, void>({
            query: () => ({
                url: `/auth/logout`,
                method: "POST",
            }),
        }),

        verifyToken: build.query<VerifyTokenResponse, void>({
            query: () => ({
                url: `/auth/verify`,
                method: "GET",
            }),
            transformResponse: (response: VerifyTokenResponse): VerifyTokenResponse => ({
                ...response,
                user: response.user ? injectStaticUrlToUser(response.user) : undefined
            }),
        }),

        refreshToken: build.mutation<AuthResponse, void>({
            query: () => ({
                url: `/auth/refresh`,
                method: "POST",
            }),
            transformResponse: (response: AuthResponse): AuthResponse => ({
                ...response,
                user: injectStaticUrlToUser(response.user)
            })
        }),
    }),
    overrideExisting: false
})

export const {
    useRegisterMutation,
    useLoginMutation,
    useLogoutMutation,
    useVerifyTokenQuery,
    useLazyVerifyTokenQuery,
    useRefreshTokenMutation
} = AuthApi