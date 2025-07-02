import { createSlice, PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '@/app/store'

import { type Comment, type Gallery, type GalleryImage, type GalleryEffects } from '@/api/utils'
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
        createGallery: (state, action: PayloadAction<{
              name: string;
              image: string;
              posterId: number;
              description: string;
              images: GalleryImage[]
        }>) => {
            const newId = state[0]?.id ? state[0].id + 1 : 1
            const {name, image, posterId, description, images} = action.payload

            const newGallery={
                id: newId,
                name: name,
                image: image,
                posterId: posterId,
                description: description, 
                images: images,
                comments: [],
                userLikes: [],
                bgColor: "#272730",
                bgEffects: {
                    stars: false
                },
                bgImage: "",
                bgRepeatRows: 1,
                bgRepeatColumns: 1,
                lightingColor: "#ffffff",
                lightingIntensity: 2.75,
            }

            state.unshift(newGallery);
        },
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
        updateGalleryImages: (state, action: PayloadAction<{ galleryId: number, images: GalleryImage[] }>) => {
            const {galleryId, images} = action.payload
            const gallery = state.find(g => g.id === galleryId)
            if (gallery) {
                gallery.images = images
            }
        },
        updateGalleryBg: (state, action: PayloadAction<{ galleryId: number, color: string, bgEffects: GalleryEffects, bgTexture: string, 
            bgRows: number, bgCols: number, lightingColor: string, lightingIntensity: number }>) => {
            const {galleryId, color, bgEffects, bgTexture, bgRows, bgCols, lightingColor, lightingIntensity} = action.payload
            const gallery = state.find(g => g.id === galleryId)
            if (gallery) {
                gallery.bgColor = color
                gallery.bgEffects = bgEffects
                gallery.bgImage = bgTexture
                gallery.bgRepeatRows = bgRows
                gallery.bgRepeatColumns = bgCols
                gallery.lightingColor = lightingColor
                gallery.lightingIntensity = lightingIntensity
            }
        },
        removeFromGallery: (state, action: PayloadAction<{ galleryId: number, imageId: number }>) => {
            const {galleryId, imageId} = action.payload
            const gallery = state.find(g => g.id === galleryId)
            if (gallery) {
                gallery.images.splice(gallery.images.findIndex(img => img.id === imageId), 1)
            }
        },
    },
})

// export the auto-generated action creator with the same name
export const { createGallery, deleteGallery, addCommentToGallery, toggleGalleryLike, 
    updateGallery, removeFromGallery, updateGalleryImages, updateGalleryBg } = galleriesSlice.actions

// export the reducer function for posts we just made
export default galleriesSlice.reducer

// helps make it easier to adapt to changes in type structure
// instead of manually changing duplicated code
export const selectAllGalleries = (state: RootState) => state.galleries

export const selectUserGalleries = (state: RootState, id: number) => {
  return state.galleries.filter((gallery) => gallery.posterId === id);
}

export const selectUserGalleriesLiked = (state: RootState, id: number) => {
  return state.galleries.filter(gallery => gallery.userLikes.includes(id));
}

export const selectGalleryById = (state: RootState, galleryId: number) =>
    state.galleries.find(gallery => gallery.id === galleryId)

export const selectAllGalleryImages = (state: RootState, galleryId: number) => {
    const gallery = state.galleries.find(gallery => gallery.id === galleryId)
    let images = []
    if (gallery) {
        for (let i = 0; i < gallery.images.length; i++) {
            const img = state.images.find(img => img.id === gallery.images[i].id)
            if (img) {
                images.push(img)
            }
        }
    }
    return images
}
