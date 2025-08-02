// https://subhranil2605.medium.com/mastering-cache-management-with-providestags-in-redux-toolkit-query-rtk-query-c9deec36b550
// https://redux-toolkit.js.org/rtk-query/overview

import type { Comment, Image, PaginatedResults } from './imagesTypes'
import { toStaticUrl } from '@/api/urls'
import { api } from '@/api/api'
import { galleriesApi } from '../userGalleries/galleriesAPI'

export const ImagesApi = api.injectEndpoints({
  endpoints: (build) => ({
    uploadImage: build.mutation<Image, { userId: string, changes: FormData }>({
      query: ({ userId, changes }) => ({
        url: `/images/upload`,
        method: "POST",
        body: changes
      }),
      invalidatesTags: (result, error, arg) => [
        { type: 'Image', id: "LIST" },
        { type: "Image", id: "SEARCH_LIST_IMAGE" }
      ],
    }),

    getAllTags: build.query<string[], void>({
      query: () => '/images/tags',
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

    getImagesByUserId: build.query<Image[], { userId: string; visibility?: string }>({
      query: ({ userId, visibility }) => ({
        url: `/users/${userId}/images`,
        params: { visibility },
      }),
      transformResponse: (response: Image[]): Image[] => response.map(image => ({
        ...image,
        imageUrl: toStaticUrl(image.imageUrl)
      })),
      providesTags: (result) => [
        { type: "Image", id: "LIST" },
        ...(result?.map((image) => ({ type: "Image" as const, id: image._id })) || [])
      ]
    }),

    getImagesByUserIdPaginated: build.query<PaginatedResults<Image>, { userId: string, page?: number, limit?: number, query?: string, visibility?: string }>({
      query: ({ userId, page, limit, query, visibility }) => ({
        url: `/users/${userId}/images`,
        params: { page, limit, query, visibility }
      }),
      transformResponse: (response: PaginatedResults<Image>): PaginatedResults<Image> => ({
        ...response,
        docs: response.docs.map(img => ({
          ...img,
          imageUrl: toStaticUrl(img.imageUrl)
        }))
      }),
      providesTags: (result) => [
        { type: "Image", id: "LIST" },
        ...(result?.docs.map(image => ({ type: "Image" as const, id: image._id })) || [])
      ]
    }),

    getImagesByUserIdScroll: build.infiniteQuery<PaginatedResults<Image>, { userId: string, query?: string, visibility?: string }, number>({
      infiniteQueryOptions: {
        initialPageParam: 1,
        getNextPageParam: (
          lastPage,
          allPages,
          lastPageParam,
          allPageParams,
          queryArg,
        ) => lastPage.hasNextPage ? lastPage.page + 1 : undefined
      },
      query: ({ queryArg: { userId, query, visibility }, pageParam }) => ({
        url: `/users/${userId}/images`,
        params: { query, page: pageParam, limit: 48, visibility }
      }),
      transformResponse: (response: PaginatedResults<Image>): PaginatedResults<Image> => ({
        ...response,
        docs: response.docs.map(img => ({
          ...img,
          imageUrl: toStaticUrl(img.imageUrl)
        }))
      }),
      providesTags: (result) => [
        { type: "Image", id: "LIST" },
        ...(result?.pages.flatMap(page => page.docs.map(image => ({ type: "Image" as const, id: image._id }))) || [])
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

    getFavoriteImagesByUserIdPaginated: build.query<PaginatedResults<Image>, { userId: string, page?: number, limit?: number, query?: string }>({
      query: ({ userId, page, limit, query }) => ({
        url: `/users/${userId}/favorite-images`,
        params: { page, limit, query }
      }),
      transformResponse: (response: PaginatedResults<Image>): PaginatedResults<Image> => ({
        ...response,
        docs: response.docs.map(img => ({
          ...img,
          imageUrl: toStaticUrl(img.imageUrl)
        }))
      }),
      providesTags: (result) => [
        { type: "Image", id: "liked-images" },
        ...(result?.docs.map((image) => ({ type: "Image" as const, id: image._id })) || [])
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

    getPlatformGalleryImagesByUserIdPaginated: build.query<PaginatedResults<Image>, { userId: string, page?: number, limit?: number, query?: string }>({
      query: ({ userId, page, limit, query }) => ({
        url: `/users/${userId}/platform-images`,
        params: { page, limit, query }
      }),
      transformResponse: (response: PaginatedResults<Image>): PaginatedResults<Image> => ({
        ...response,
        docs: response.docs.map(img => ({
          ...img,
          imageUrl: toStaticUrl(img.imageUrl)
        }))
      }),
      providesTags: (result) => [
        { type: "Image", id: "platform-gallery-list" },
        ...(result?.docs.map((image) => ({ type: "Image" as const, id: image._id })) || [])
      ]
    }),

    deleteImageById: build.mutation<void, { imageId: string }>({
      query: ({ imageId }) => ({
        url: `/images/${imageId}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, { imageId }) => [
        { type: "Image", id: "LIST" },
        { type: "Image", id: "platform-gallery-list" },
        { type: "Image", id: "liked-images" },
        { type: "Image", id: "SEARCH_LIST_IMAGE" }
      ],
      async onQueryStarted({ imageId }, { dispatch, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          if (Array.isArray(result)) {
            const galleryTags = result.map((galleryId) => ({
              type: 'Gallery' as const,
              id: galleryId,
            }));
            dispatch(galleriesApi.util.invalidateTags(galleryTags));
          }
        } catch (error) {
          console.error('Error deleting gallery cache', error);
        }
      },
    }),

    updateImageById: build.mutation<Image, { imageId: string, title: string, description: string, tags: string[], visibility: string }>({
      query: ({ imageId, title, description, tags, visibility }) => ({
        url: `/images/${imageId}`,
        method: "PATCH",
        body: { title, description, tags, visibility }
      }),
      invalidatesTags: (result, error, { imageId }) => [
        { type: "Image", id: imageId },
        { type: "Image", id: "SEARCH_LIST_IMAGE" }
      ],
      async onQueryStarted({ imageId }, { dispatch, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;
          if (Array.isArray(result.galleriesChanged)) {
            const galleryTags = result.galleriesChanged.map((galleryId) => ({
              type: 'Gallery' as const,
              id: galleryId,
            }));
            dispatch(galleriesApi.util.invalidateTags(galleryTags));
          }
        } catch (error) {
          console.error('Error deleting gallery cache', error);
        }
      },
    }),

    toggleImageLike: build.mutation<Image, { imageId: string }>({
      query: ({ imageId }) => ({
        url: `/images/${imageId}`,
        method: "PATCH",
        body: { toggleLike: true }
      }),
      invalidatesTags: (result, error, { imageId }) => [
        { type: "Image", id: imageId },
        { type: "Image", id: "liked-images" },
        { type: "Image", id: "SEARCH_LIST_IMAGE" }
      ],
    }),

    toggleImageInPlatformGallery: build.mutation<Image, { imageId: string }>({
      query: ({ imageId }) => ({
        url: `/images/${imageId}`,
        method: "PATCH",
        body: { togglePlatformGallery: true }
      }),
      invalidatesTags: (result, error, { imageId }) => [{ type: "Image", id: imageId }, { type: "Image", id: "platform-gallery-list" }, { type: "Gallery", id: "LIST" }],
    }),

    addCommentToImage: build.mutation<Comment, { imageId: string, comment: string }>({
      query: ({ imageId, comment }) => ({
        url: `/images/${imageId}/comments`,
        method: "POST",
        body: { comment },
      }),
      invalidatesTags: (result, error, { imageId }) => [{ type: "Image", id: imageId }],
    }),

    deleteCommentFromImage: build.mutation<void, { imageId: string, commentId: string }>({
      query: ({ imageId, commentId }) => ({
        url: `/images/${imageId}/comments/${commentId}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, { imageId }) => [{ type: "Image", id: imageId }],
    }),
  }),
  overrideExisting: false,
})

export const {
  useUploadImageMutation,
  useLazyGetAllTagsQuery,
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
  useGetPlatformImagesQuery,
  useGetImagesByUserIdPaginatedQuery,
  useGetFavoriteImagesByUserIdPaginatedQuery,
  useGetPlatformGalleryImagesByUserIdPaginatedQuery,
  useGetImagesByUserIdScrollInfiniteQuery
} = ImagesApi