import { createSlice, PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '@/app/store'

import { Gallery, User } from '@/api/utils';
import db from '@/api/mockdb.json'

import { galleriesApi } from './galleriesAPI';

// note that fields must be serializable

interface GalleriesState {}

const initialState: GalleriesState = {};

// create the slice and pass in the initial state
// REMINDER: because createSlice uses Immer
// we can safely 'mutate' things here
// because Immer makes it so it's acutally immutable
// don't do this outside!
const galleriesSlice = createSlice({
    name: 'galleries',
    initialState,
    reducers: {},
});

export default galleriesSlice.reducer;



const selectGetGalleriesResult = galleriesApi.endpoints.getGalleries.select();

export const selectAllGalleries = (state: RootState): Gallery[] => {
    return selectGetGalleriesResult(state)?.data ?? [];
};

// Selects galleries for a specific user.
export const selectUserGalleries = (state: RootState, userId: string): Gallery[] => {
    const allGalleries = selectAllGalleries(state);
    // posterId is now always a string, so we can do a direct comparison.
    return allGalleries.filter((gallery) => gallery.posterId === userId);
};

// Selects galleries liked by a specific user.
export const selectUserGalleriesLiked = (state: RootState, userId: string): Gallery[] => {
    const allGalleries = selectAllGalleries(state);
    // userLikes is now just an array of strings, so we can use .includes().
    return allGalleries.filter(gallery => gallery.userLikes.includes(userId));
};

// Selects a single gallery by its ID from the cached list.
export const selectGalleryById = (state: RootState, galleryId: string): Gallery | undefined => {
    const allGalleries = selectAllGalleries(state);
    return allGalleries.find(gallery => gallery._id === galleryId);
};

// selectAllGalleryImages not needed since in routes/galleries.js I used populate in router.get('/:galleryId', async (req, res, next)