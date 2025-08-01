import { configureStore } from '@reduxjs/toolkit'
import authReducer from '@/features/auth/authslice'
import imageReducer from '@/features/userImages/imagesslice'
import userReducer from '@/features/users/usersslice'
import galleriesReducer from '@/features/userGalleries/galleriesSlice'
import routesReducer from '@/features/routes/routesslice'
import { api } from '@/api/api'
import { GetPositionsAPI } from '@/features/mapInterface/getPositionsApi'

export const store = configureStore({
  // Pass in the root reducer setup as the `reducer` argument
  reducer: {
    auth: authReducer,
    images: imageReducer,
    users: userReducer,
    galleries: galleriesReducer,
    routes: routesReducer,
    [api.reducerPath]: api.reducer,
    [GetPositionsAPI.reducerPath]: GetPositionsAPI.reducer
  },
  middleware: (getDefaultMiddleware) =>  
    getDefaultMiddleware()
      .concat(api.middleware)
      .concat(GetPositionsAPI.middleware)
})

// --- keep track of types, so export these too --- //

// Infer the type of `store`
export type AppStore = typeof store
// Infer the `AppDispatch` type from the store itself
export type AppDispatch = typeof store.dispatch
// Same for the `RootState` type
export type RootState = ReturnType<typeof store.getState>