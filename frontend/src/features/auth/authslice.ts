import { createSlice, PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '@/app/store'
import { User } from '@/api/utils'

export interface Auth {
    user: string | null
}

// is user id a string or number??
// should other user info be loaded too?
const initialState: Auth = { user: "68689dc5a1920e6bbd454155" }

// create the slice and pass in the initial state
// REMINDER: because createSlice uses Immer
// we can safely 'mutate' things here
// because Immer makes it so it's acutally immutable
// don't do this outside!
const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        userLoggedIn(state, action: PayloadAction<Auth>) {
            state.user = action.payload.user
        },
        userLoggedOut(state) {
            state.user = null
        }
    },
})

// export the auto-generated action creator with the same name
export const { userLoggedIn, userLoggedOut } = authSlice.actions

// export the reducer function for posts we just made
export default authSlice.reducer

export const selectCurrentUsername = (state: RootState) => state.auth.user

// export const selectUserById = (state: RootState, userId: string) =>
//     state.users.find(user => user._id === userId)

// export const selectAllUsers = (state: RootState) => state.users
