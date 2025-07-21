import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from '@/app/store'
import { User } from '@/api/utils'
import { injectStaticUrlToUser, toStaticUrl } from '@/api/urls'

export interface AuthState {
    user: User | null
    isAuthenticated: boolean
}

const initialState: AuthState = {
    user: null,
    isAuthenticated: false
}

// create the slice and pass in the initial state
const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        userLoggedIn(state, action: PayloadAction<{ user: User }>) {
            state.user = injectStaticUrlToUser(action.payload.user)
            state.isAuthenticated = true
        },
        userLoggedOut(state) {
            state.user = null
            state.isAuthenticated = false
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
        }
    },
})

export const {
    userLoggedIn,
    userLoggedOut,
    userProfileUpdated,
    setAuthFromToken
} = authSlice.actions

export default authSlice.reducer

export const selectCurrentUser = (state: RootState) => state.auth.user
export const selectCurrentUsername = (state: RootState) => state.auth.user?.username ?? null
export const selectCurrentUserId = (state: RootState) => state.auth.user?._id ?? null
export const selectIsAuthenticated = (state: RootState) => state.auth.isAuthenticated

export const selectUserById = (state: RootState, userId: string) =>
    state.users.find(user => user._id === userId)

export const selectAllUsers = (state: RootState) => state.users

export const selectUserForAPI = (state: RootState) => ({
    user: state.auth.user,
    isAuthenticated: state.auth.isAuthenticated
})