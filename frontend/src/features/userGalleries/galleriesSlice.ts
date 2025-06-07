import { createSlice, PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '@/app/store'

import { type Comment, type Gallery } from '@/api/utils'
import db from '@/api/mockdb.json'

// note that fields must be serializable
const initialState: Gallery[] = db.galleries

// create the slice and pass in the initial state
// REMINDER: because createSlice uses Immer
// we can safely 'mutate' things here
// because Immer makes it so it's acutally immutable
// don't do this outside!
const galleriesSlice = createSlice({
    name: 'galleries',
    initialState,
    reducers: {
        updateGallery: (state, action: PayloadAction<{ id: number; changes: Partial<Gallery> }>) => {
            const gallery = state.find(g => g.id === action.payload.id);
            if (gallery) {
                Object.assign(gallery, action.payload.changes);
            }
        },
        deleteGallery(state, action: PayloadAction<number>) {
            const id = action.payload
            state.splice(state.findIndex(g => g.id === id), 1)
        },
        addCommentToGallery: (state, action: PayloadAction<{ galleryId: number, comment: Comment }>) => {
            const { galleryId, comment } = action.payload
            const galleryFound = state.find(gallery => gallery.id === galleryId)
            if (galleryFound) {
                galleryFound.comments.unshift(comment)
            }
        },
        toggleGalleryLike: (state, action: PayloadAction<{ galleryId: number, userId: number }>) => {
            const { galleryId, userId } = action.payload
            const galleryFound = state.find(gallery => gallery.id === galleryId)
            if (galleryFound) {
                const idFoundIndex = galleryFound.userLikes.findIndex(id => id === userId)
                if (idFoundIndex !== -1) {
                    galleryFound.userLikes.splice(idFoundIndex, 1)
                } else {
                    galleryFound.userLikes.push(userId)
                }
            }
        },
    },
})

// export the auto-generated action creator with the same name
export const { deleteGallery, addCommentToGallery, toggleGalleryLike, updateGallery } = galleriesSlice.actions

// export the reducer function for posts we just made
export default galleriesSlice.reducer

// helps make it easier to adapt to changes in type structure
// instead of manually changing duplicated code
export const selectAllGalleries = (state: RootState) => state.galleries

export const selectGalleryById = (state: RootState, galleryId: number) =>
    state.galleries.find(gallery => gallery.id === galleryId)

// export const selectProductByName = (state: RootState, productName: string) => {
//     const results = [];
//     for (let i = 0; i < state.products.length; i++) {
//         if (state.products[i].name.toLowerCase().includes(productName.toLowerCase())) {
//             results.push(state.products[i])
//         }
//     }
//     return results
// }

// export const selectProductsByCategories = (state: RootState, categories: string[]) => {
//     const results = [];
//     for (let i = 0; i < state.products.length; i++) {
//         for (let j = 0; j < categories.length; j++) {
//             if (state.products[i].category.toLowerCase() === categories[j].toLowerCase()) {
//                 results.push(state.products[i])
//             }
//         }
//     }
//     return results
// }

// export const selectProductById = (state: RootState, productId: string) =>
//     state.products.find(product => product.id === productId) 