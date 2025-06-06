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
    userLikes: number[]
}

// this is TS' way of making sure fields of productUpdate are consistent
// type ProductUpdate = Pick<Product, 'id' | 'quantity'>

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
        // productSold(state, action: PayloadAction<ProductUpdate>) {
        //     const { id, quantity } = action.payload
        //     const productFound = state.find(product => product.id === id)
        //     // should return error if too much?
        //     if (productFound && (productFound.quantity - quantity >= 0)) {
        //         productFound.quantity -= quantity
        //     }
        // },
        addCommentToImage: (state, action: PayloadAction<{ imageId: number, comment: Comment }>) => {
            // these are only for m1 functionality, will be changed to server calls 
            const { imageId, comment } = action.payload
            const imageFound = state.find(image => image.id === imageId)
            if (imageFound) {
                imageFound.comments.unshift(comment)
            }
        },
        toggleLike: (state, action: PayloadAction<{ imageId: number, userId: number }>) => {
            // these are only for m1 functionality, will be changed to server calls 
            const { imageId, userId } = action.payload
            const imageFound = state.find(image => image.id === imageId)
            if (imageFound) {
                const idFoundIndex = imageFound.userLikes.findIndex(id => id === userId)
                if (idFoundIndex !== -1) {
                    imageFound.userLikes.splice(idFoundIndex, 1)
                } else {
                    imageFound.userLikes.push(userId)
                }
            }
        },
        updateImageDetails: (state, action: PayloadAction<
            {
                imageId: number,
                title: string,
                description: string,
                tags: string[]
            }
        >) => {
            // these are only for m1 functionality, will be changed to server calls 
            const { imageId, title, description, tags } = action.payload
            const imageFound = state.find(image => image.id === imageId)
            if (imageFound) {
                imageFound.title = title
                imageFound.description = description
                imageFound.tags = tags
            }
        },
        deleteImage: (state, action: PayloadAction<number>) => {
            const id = action.payload
            const index = state.findIndex(i => i.id === id)
            if (index !== -1) {
                state.splice(index, 1)
            }
        },
    },
})

// export the auto-generated action creator with the same name
export const { addCommentToImage, toggleLike, updateImageDetails, deleteImage } = imagesSlice.actions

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

export const selectImageById = (state: RootState, imageId: number) =>
    state.images.find(image => image.id === imageId)