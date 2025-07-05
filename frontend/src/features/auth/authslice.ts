import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from '@/app/store'
import { User } from '@/api/utils'
import { toStaticUrl } from '@/api/urls'

// Auth state interface
export interface AuthState {
    user: User | null
    token: string | null
    isAuthenticated: boolean
}

// Helper functions for localStorage
const saveAuthToStorage = (user: User, token: string) => {
    try {
        localStorage.setItem('auth', JSON.stringify({ user, token }))
    } catch (error) {
        console.error('Failed to save auth to localStorage:', error)
    }
}

const loadAuthFromStorage = (): { user: User; token: string } | null => {
    try {
        const stored = localStorage.getItem('auth')
        if (stored) {
            return JSON.parse(stored)
        }
    } catch (error) {
        console.error('Failed to load auth from localStorage:', error)
    }
    return null
}

const clearAuthFromStorage = () => {
    try {
        localStorage.removeItem('auth')
    } catch (error) {
        console.error('Failed to clear auth from localStorage:', error)
    }
}

// Load initial state from localStorage if available
const storedAuth = loadAuthFromStorage()
const initialState: AuthState = storedAuth
    ? {
        user: storedAuth.user,
        token: storedAuth.token,
        isAuthenticated: true
    }
    : {
        user: null,
        token: null,
        isAuthenticated: false
    }

const injectStaticUrlToUser = (user: User) => ({
    ...user,
    image: toStaticUrl(user.image)
})

// create the slice and pass in the initial state
const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        userLoggedIn(state, action: PayloadAction<{ user: User; token: string }>) {
            state.user = injectStaticUrlToUser(action.payload.user)
            state.token = action.payload.token
            state.isAuthenticated = true
            // Save to localStorage
            saveAuthToStorage(action.payload.user, action.payload.token)
        },
        userLoggedOut(state) {
            state.user = null
            state.token = null
            state.isAuthenticated = false
            // Clear from localStorage
            clearAuthFromStorage()
        },
        userProfileUpdated(state, action: PayloadAction<User>) {
            if (state.user && state.token) {
                state.user = { ...state.user, ...action.payload }
                // Update localStorage with new user data
                saveAuthToStorage(state.user, state.token)
            }
        },
        setAuthFromStorage(state, action: PayloadAction<{ user: User; token: string }>) {
            state.user = injectStaticUrlToUser(action.payload.user)
            state.token = action.payload.token
            state.isAuthenticated = true
        }
    },
})

export const {
    userLoggedIn,
    userLoggedOut,
    userProfileUpdated,
    setAuthFromStorage
} = authSlice.actions

export default authSlice.reducer

export const selectCurrentUser = (state: RootState) => state.auth.user
export const selectCurrentUsername = (state: RootState) => state.auth.user?.username
export const selectCurrentUserId = (state: RootState) => state.auth.user?._id
export const selectAuthToken = (state: RootState) => state.auth.token
export const selectIsAuthenticated = (state: RootState) => state.auth.isAuthenticated

export const selectUserById = (state: RootState, userId: string) =>
    state.users.find(user => user._id === userId)

// export const selectAllUsers = (state: RootState) => state.users

export const selectUserForAPI = (state: RootState) => ({
    user: state.auth.user,
    token: state.auth.token,
    isAuthenticated: state.auth.isAuthenticated
})