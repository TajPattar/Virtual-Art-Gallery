import { createSlice, PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '@/app/store'

import db from '@/api/mockdb.json'

export interface Comment {
    userId: number
    comment: string
}

export interface Image {
    id: number
    posterId: number
    imageUrl: string
    description: string
    title: string
    tags: string[]
    comments: Comment[]
}

// note that fields must be serializable
const initialState: Image[] = db.images

// create the slice and pass in the initial state
// REMINDER: because createSlice uses Immer
// we can safely 'mutate' things here
// because Immer makes it so it's acutally immutable
// don't do this outside!
const imagesSlice = createSlice({
    name: 'images',
    initialState,
    reducers: {
        deleteImage(state, action: PayloadAction<number>) {
            const id = action.payload
            state.splice(state.findIndex(i => i.id === id), 1)
        },
    },
})

// export the auto-generated action creator with the same name
export const { deleteImage } = imagesSlice.actions

// export the reducer function for posts we just made
export default imagesSlice.reducer

// helps make it easier to adapt to changes in type structure
// instead of manually changing duplicated code
export const selectAllImages = (state: RootState) => state.images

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