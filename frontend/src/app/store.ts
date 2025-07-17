import { configureStore } from '@reduxjs/toolkit'
import authReducer from '@/features/auth/authslice'
import imageReducer from '@/features/userImages/imagesslice'
import userReducer from '@/features/users/usersslice'
import galleriesReducer from '@/features/userGalleries/galleriesSlice'
import { SearchApi } from '@/features/search/searchApi'
import { UsersApi } from '@/features/users/usersApi'
import { ImagesApi } from '@/features/userImages/imagesApi'
import { AuthApi } from '@/features/auth/authApi'
import { setupListeners } from '@reduxjs/toolkit/query'
import { galleriesApi } from '@/features/userGalleries/galleriesAPI';
import { GetPositionsAPI } from '@/features/mapInterface/getPositionsApi'

export const store = configureStore({
  // Pass in the root reducer setup as the `reducer` argument
  reducer: {
    auth: authReducer,
    images: imageReducer,
    users: userReducer,
    galleries: galleriesReducer,
    [UsersApi.reducerPath]: UsersApi.reducer,
    [ImagesApi.reducerPath]: ImagesApi.reducer,
    [galleriesApi.reducerPath]: galleriesApi.reducer,
    [AuthApi.reducerPath]: AuthApi.reducer,
    [SearchApi.reducerPath]: SearchApi.reducer,
    [GetPositionsAPI.reducerPath]: GetPositionsAPI.reducer
  },
  middleware: (getDefaultMiddleware) =>  
    getDefaultMiddleware()
      .concat(UsersApi.middleware)
      .concat(ImagesApi.middleware)
      .concat(galleriesApi.middleware)
      .concat(SearchApi.middleware)
      .concat(AuthApi.middleware)
      .concat(GetPositionsAPI.middleware)
})

// --- keep track of types, so export these too --- //

// Infer the type of `store`
export type AppStore = typeof store
// Infer the `AppDispatch` type from the store itself
export type AppDispatch = typeof store.dispatch
// Same for the `RootState` type
export type RootState = ReturnType<typeof store.getState>