import { createSlice, PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '@/app/store'

import db from '@/api/mockdb.json'

export interface User {
  id: number;
  username: string;
  image: string;
  bio: string;
};


// this is TS' way of making sure fields of productUpdate are consistent

// note that fields must be serializable
const initialState: User[] = db.users

// create the slice and pass in the initial state
// REMINDER: because createSlice uses Immer
// we can safely 'mutate' things here
// because Immer makes it so it's acutally immutable
// don't do this outside!
const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    // TODO:

    updateUserProfile: (state, action: PayloadAction<{ userId: number; bio?: string; image?: string }>) => {
      const { userId, bio, image } = action.payload
      const user = state.find(user => user.id === userId)
      if (user) {
        if (bio) user.bio = bio
        if (image) user.image = image
      }
    },
  },
});

// export the auto-generated action creator with the same name
export const { updateUserProfile } = usersSlice.actions

// export the reducer function for posts we just made
export default usersSlice.reducer

// helps make it easier to adapt to changes in type structure
// instead of manually changing duplicated code

export const selectUserById = (state: RootState, userId: number) =>
    state.users.find(user => user.id === userId) 