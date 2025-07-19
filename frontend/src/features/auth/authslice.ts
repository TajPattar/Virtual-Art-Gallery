import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from '@/app/store'
import { User } from '@/api/utils'
import { injectStaticUrlToUser } from '@/api/urls'

// Auth state interface
export interface AuthState {
    user: User | null
    token: string | null  // Access token stored in memory only
    isAuthenticated: boolean
}

// Helper functions for user data in localStorage (no token storage)
const saveUserToStorage = (user: User) => {
    try {
        localStorage.setItem('user', JSON.stringify(user))
    } catch (error) {
        console.error('Failed to save user to localStorage:', error)
    }
}

const loadUserFromStorage = (): User | null => {
    try {
        const stored = localStorage.getItem('user')
        if (stored) {
            return JSON.parse(stored)
        }
    } catch (error) {
        console.error('Failed to load user from localStorage:', error)
    }
    return null
}

const clearUserFromStorage = () => {
    try {
        localStorage.removeItem('user')
    } catch (error) {
        console.error('Failed to clear user from localStorage:', error)
    }
}

// Load initial state - only user data from localStorage, token will be refreshed
const storedUser = loadUserFromStorage()
const initialState: AuthState = {
    user: storedUser,
    token: null, // Always start with null token - will be refreshed on app load
    isAuthenticated: false // Will be set to true after successful token refresh
}

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        userLoggedIn(state, action: PayloadAction<{ user: User; token: string }>) {
            state.user = injectStaticUrlToUser(action.payload.user)
            state.token = action.payload.token
            state.isAuthenticated = true
            // Only save user data to localStorage, not the token
            saveUserToStorage(action.payload.user)
        },
        userLoggedOut(state) {
            state.user = null
            state.token = null
            state.isAuthenticated = false
            // Clear user data from localStorage
            clearUserFromStorage()
        },
        userProfileUpdated(state, action: PayloadAction<User>) {
            if (state.user) {
                state.user = { ...state.user, ...action.payload }
                state.user = injectStaticUrlToUser(state.user)
                // Update localStorage with new user data
                saveUserToStorage(state.user)
            }
        },
        // New action to set token without affecting user data
        tokenRefreshed(state, action: PayloadAction<string>) {
            state.token = action.payload
            if (state.user) {
                state.isAuthenticated = true
            }
        },
        // Action to restore user from storage (used on app initialization)
        restoreUserFromStorage(state) {
            const storedUser = loadUserFromStorage()
            if (storedUser) {
                state.user = injectStaticUrlToUser(storedUser)
                // Don't set isAuthenticated true yet - wait for token refresh
            }
        }
    },
})

export const {
    userLoggedIn,
    userLoggedOut,
    userProfileUpdated,
    tokenRefreshed,
    restoreUserFromStorage
} = authSlice.actions

export default authSlice.reducer

export const selectCurrentUser = (state: RootState) => state.auth.user
export const selectCurrentUsername = (state: RootState) => state.auth.user?.username ?? null
export const selectCurrentUserId = (state: RootState) => state.auth.user?._id ?? null
export const selectAuthToken = (state: RootState) => state.auth.token
export const selectIsAuthenticated = (state: RootState) => state.auth.isAuthenticated

export const selectUserById = (state: RootState, userId: string) =>
    state.users.find(user => user._id === userId)

export const selectAllUsers = (state: RootState) => state.users

export const selectUserForAPI = (state: RootState) => ({
    user: state.auth.user,
    token: state.auth.token,
    isAuthenticated: state.auth.isAuthenticated
})