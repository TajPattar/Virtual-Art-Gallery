import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from '@/app/store'
import { User } from '@/api/utils'
import { injectStaticUrlToUser } from '@/api/urls'

export interface AuthState {
    user: User | null
    isAuthenticated: boolean
    sessionExpired: boolean
}

const initialState: AuthState = {
    user: null,
    isAuthenticated: false,
    sessionExpired: false
}

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        userLoggedIn(state, action: PayloadAction<{ user: User }>) {
            state.user = injectStaticUrlToUser(action.payload.user)
            state.isAuthenticated = true
            state.sessionExpired = false
        },
        userLoggedOut(state) {
            state.user = null
            state.isAuthenticated = false
            state.sessionExpired = false
            // server will clear the cookie
        },
        userProfileUpdated(state, action: PayloadAction<User>) {
            if (state.user) {
                state.user = { ...state.user, ...action.payload }
                state.user = injectStaticUrlToUser(state.user)
            }
        },
        setAuthFromToken(state, action: PayloadAction<{ user: User }>) {
            state.user = injectStaticUrlToUser(action.payload.user)
            state.isAuthenticated = true
            state.sessionExpired = false
        },
        sessionExpired(state) {
            state.user = null
            state.isAuthenticated = false
            state.sessionExpired = true
        },
        clearSessionExpired(state) {
            state.sessionExpired = false
        },
    },
})

export const {
    userLoggedIn,
    userLoggedOut,
    userProfileUpdated,
    setAuthFromToken,
    sessionExpired,
    clearSessionExpired
} = authSlice.actions

export default authSlice.reducer

export const selectCurrentUser = (state: RootState) => state.auth.user
export const selectCurrentUsername = (state: RootState) => state.auth.user?.username ?? null
export const selectCurrentUserId = (state: RootState) => state.auth.user?._id ?? null
export const selectIsAuthenticated = (state: RootState) => state.auth.isAuthenticated
export const selectSessionExpired = (state: RootState) => state.auth.sessionExpired
