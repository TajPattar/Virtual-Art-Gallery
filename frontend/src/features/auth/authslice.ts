import { createSlice, PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '@/app/store'

// Define the user interface based on your User schema
export interface User {
    _id: string
    username: string
    image?: string
    bio?: string
}
  
// Auth state interface
export interface AuthState {
    user: User | null
    token: string | null
    isAuthenticated: boolean
}
  
// Initial state
const initialState: AuthState = {
    user: null,
    token: null,
    isAuthenticated: false
}

// create the slice and pass in the initial state
// REMINDER: because createSlice uses Immer
// we can safely 'mutate' things here
// because Immer makes it so it's acutally immutable
// don't do this outside!
const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        userLoggedIn(state, action: PayloadAction<{ user: User; token: string }>) { // login (action for when user logs in)
            state.user = action.payload.user
            state.token = action.payload.token
            state.isAuthenticated = true
        },
        userLoggedOut(state) { //logout (action for when user logs out)
            state.user = null
            state.token = null
            state.isAuthenticated = false
        },

        // Action to update user profile (after editing profile)
        userProfileUpdated(state, action: PayloadAction<User>) {
            if (state.user) {
            state.user = { ...state.user, ...action.payload }
            }
        },
        
        // Action to set auth state from stored token (for app initialization)
        setAuthFromStorage(state, action: PayloadAction<{ user: User; token: string }>) {
            state.user = action.payload.user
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
export const selectAllUsers = (state: RootState) => state.users

export const selectUserForAPI = (state: RootState) => ({
    user: state.auth.user,
    token: state.auth.token,
    isAuthenticated: state.auth.isAuthenticated
})
