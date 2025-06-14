import { createSlice, nanoid, PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '@/app/store'

import { type Image, Comment } from '@/api/utils'
import db from '@/api/mockdb.json'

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
        saveImage: (state, action: PayloadAction<{ posterId: number, imageUrl: string, description: string,
            title: string, tags: string[], width: number, height: number }>) => {
            const { posterId, imageUrl, description, title, tags, width, height } = action.payload

            const newId = state[0]?.id ? state[0].id + 1 : 1

            const newImage: Image = {
                // uncomment this if pushing element rather than unshifting
                // id: state[state.length - 1].id + 1, // since we are unshifting and not pushing, this results in taking same last element
                id: newId,
                posterId: posterId,
                imageUrl: imageUrl,
                title: title,
                description: description,
                tags: tags,
                comments: [],
                userLikes: [],
                width: width,
                height: height,
                inPlatformGallery: false
            }
            
            state.unshift(newImage);
        },
        addCommentToImage: (state, action: PayloadAction<{ imageId: number, comment: Comment }>) => {
            // these are only for m1 functionality, will be changed to server calls 
            const { imageId, comment } = action.payload
            const imageFound = state.find(image => image.id === imageId)
            if (imageFound) {
                imageFound.comments.unshift(comment)
            }
        },
        toggleImageLike: (state, action: PayloadAction<{ imageId: number, userId: number }>) => {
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
        toggleInPlatformGallery: (state, action: PayloadAction<number>) => {
            const id = action.payload
            const image = state.find(i => i.id === id)
            if (image) {
                image.inPlatformGallery = !image.inPlatformGallery 
            }
        },
    },
})

// export the auto-generated action creator with the same name
export const { saveImage, addCommentToImage, toggleImageLike, updateImageDetails,
    deleteImage, toggleInPlatformGallery } = imagesSlice.actions

// export the reducer function for posts we just made
export default imagesSlice.reducer

// helps make it easier to adapt to changes in type structure
// instead of manually changing duplicated code
export const selectAllImages = (state: RootState) => state.images

export const selectUserImages = (state: RootState, id: number) => {
  return state.images.filter((image) => image.posterId === id);
}

export const selectUserImagesLiked = (state: RootState, id: number) => {
  return state.images.filter(image => image.userLikes.includes(id));
}

export const selectUserImagesInPlatform = (state: RootState, id: number) => {
  return state.images.filter(image => image.posterId == id && image.inPlatformGallery);
}

export const selectAllImagesInPlatform = (state: RootState) => {
  return state.images.filter(image => image.inPlatformGallery);
}

export const selectImageById = (state: RootState, imageId: number) =>
    state.images.find(image => image.id === imageId)