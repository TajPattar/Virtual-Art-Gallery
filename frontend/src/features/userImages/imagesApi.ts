// https://subhranil2605.medium.com/mastering-cache-management-with-providestags-in-redux-toolkit-query-rtk-query-c9deec36b550
// https://redux-toolkit.js.org/rtk-query/overview

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { Comment, Image } from './imagesTypes'
import { toStaticUrl } from '@/api/urls'
import { SERVER_URL } from '@/api/dockerenv'

export const ImagesApi = createApi({
  reducerPath: 'ImagesApi',
  baseQuery: fetchBaseQuery({ baseUrl: SERVER_URL }),
  tagTypes: ["Image"],
  endpoints: (build) => ({
    uploadImage: build.mutation<Image, { userId: string, changes: FormData }>({
      query: ({ userId, changes }) => ({
        url: `/images/upload`,
        method: "POST",
        body: changes
      }),
      invalidatesTags: (result, error, arg) => [{ type: 'Image', id: "LIST" }],
    }),
    getImageDetailById: build.query<Image, string>({
      query: (id) => `/images/${id}`,
      transformResponse: (response: Image): Image => ({
        // https://dev.to/lada496/rtk-query-how-to-modify-query-responses-with-transformresponse-4ikj
        ...response,
        imageUrl: toStaticUrl(response.imageUrl)
      }),
      providesTags: (result, error, id) => [{ type: "Image", id }],
    }),
    getPlatformImages: build.query<Image[], void>({
      query: () => `/images?inPlatformGallery=true`,
      transformResponse: (response: Image[]): Image[] => response.map(image => ({
        ...image,
        imageUrl: toStaticUrl(image.imageUrl)
        })),
      providesTags: (result) => [
        { type: "Image", id: "LIST" },
        ...(result?.map((image) => ({ type: "Image" as const, id: image._id })) || [])
      ]
    }),
    getImagesByUserId: build.query<Image[], string>({
      query: (userId) => `/users/${userId}/images`,
      transformResponse: (response: Image[]): Image[] => response.map(image => ({
        ...image,
        imageUrl: toStaticUrl(image.imageUrl)
      })),
      providesTags: (result) => [
        { type: "Image", id: "LIST" },
        ...(result?.map((image) => ({ type: "Image" as const, id: image._id })) || [])
      ]
    }),
    getFavoriteImagesByUserId: build.query<Image[], string>({
      query: (userId) => `/users/${userId}/favorite-images`,
      transformResponse: (response: Image[]): Image[] => response.map(image => ({
        ...image,
        imageUrl: toStaticUrl(image.imageUrl)
      })),
      providesTags: (result) => [
        { type: "Image", id: "liked-images" },
        ...(result?.map((image) => ({ type: "Image" as const, id: image._id })) || [])
      ]
    }),
    getPlatformGalleryImagesByUserId: build.query<Image[], string>({
      query: (userId) => `/users/${userId}/platform-images`,
      transformResponse: (response: Image[]): Image[] => response.map(image => ({
        ...image,
        imageUrl: toStaticUrl(image.imageUrl)
      })),
      providesTags: (result) => [
        { type: "Image", id: "platform-gallery-list" },
        ...(result?.map((image) => ({ type: "Image" as const, id: image._id })) || [])
      ]
    }),
    deleteImageById: build.mutation<void, { imageId: string }>({
      query: ({ imageId }) => ({
        url: `/images/${imageId}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, { imageId }) => [{ type: "Image", id: imageId }],
    }),
    updateImageById: build.mutation<Image, { userId: string, imageId: string, title: string, description: string, tags: string[] }>({
      query: ({ imageId, userId, title, description, tags }) => ({
        url: `/images/${imageId}`,
        method: "PATCH",
        body: { userId, title, description, tags }
      }),
      invalidatesTags: (result, error, { imageId }) => [{ type: "Image", id: imageId }],
    }),
    toggleImageLike: build.mutation<Image, { userId: string, imageId: string }>({
      query: ({ imageId, userId }) => ({
        url: `/images/${imageId}`,
        method: "PATCH",
        body: { userId, toggleLike: true }
      }),
      invalidatesTags: (result, error, { imageId }) => [{ type: "Image", id: imageId }, { type: "Image", id: "liked-images" }],
    }),
    toggleImageInPlatformGallery: build.mutation<Image, { userId: string, imageId: string }>({
      query: ({ imageId, userId }) => ({
        url: `/images/${imageId}`,
        method: "PATCH",
        body: { userId, togglePlatformGallery: true }
      }),
      invalidatesTags: (result, error, { imageId }) => [{ type: "Image", id: imageId }, { type: "Image", id: "platform-gallery-list" }],
    }),
    addCommentToImage: build.mutation<Comment, { imageId: string, userId: string, comment: string }>({
      query: ({ imageId, userId, comment }) => ({
        url: `/images/${imageId}/comments`,
        method: "POST",
        body: { userId, comment },
      }),
      invalidatesTags: (result, error, { imageId }) => [{ type: "Image", id: imageId }],
    }),
    // TODO: add way to delete comment from image on frontend
    deleteCommentFromImage: build.mutation<void, { imageId: string, userId: string, commentId: string }>({
      query: ({ imageId, userId, commentId }) => ({
        url: `/images/${imageId}/comments/${commentId}`,
        method: "DELETE",
        body: { userId }
      }),
      invalidatesTags: (result, error, { imageId }) => [{ type: "Image", id: imageId }],
    }),
  }),
})

export const {
  useUploadImageMutation,
  useGetImageDetailByIdQuery,
  useGetImagesByUserIdQuery,
  useGetFavoriteImagesByUserIdQuery,
  useGetPlatformGalleryImagesByUserIdQuery,
  useUpdateImageByIdMutation,
  useToggleImageLikeMutation,
  useToggleImageInPlatformGalleryMutation,
  useAddCommentToImageMutation,
  useDeleteCommentFromImageMutation,
  useDeleteImageByIdMutation,
  useGetPlatformImagesQuery
} = ImagesApi