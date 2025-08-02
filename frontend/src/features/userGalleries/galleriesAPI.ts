import { Gallery, Comment, PaginatedResults } from '../userImages/imagesTypes';
import { toStaticUrl } from '@/api/urls';

import { api } from '@/api/api';


// https://www.youtube.com/watch?v=sKJU5_3Vx0A

export const galleriesApi = api.injectEndpoints({
    endpoints: (builder) => ({
        getGalleries: builder.query<Gallery[], void>({
            query: () => 'galleries',
            transformResponse: (response: Gallery[]): Gallery[] => response.map(gallery => ({
                ...gallery,
                imageUrl: toStaticUrl(gallery.imageUrl)
            })),
            providesTags: (result) =>
                result
                    ? [...result.map(({ _id }) => ({ type: 'Gallery' as const, id: _id })), { type: 'Gallery', id: 'gallery-list' }]
                    : [{ type: 'Gallery', id: 'gallery-list' }],
        }),

        getGalleryById: builder.query<Gallery, string>({
            query: (id) => `galleries/${id}`,
            transformResponse: (response: Gallery): Gallery => ({
                ...response,
                imageUrl: toStaticUrl(response.imageUrl),
                backgroundImage: toStaticUrl(response.backgroundImage),
                images: response.images.map(img => ({ ...img, imageId: { ...img.imageId, imageUrl: toStaticUrl(img.imageId.imageUrl) } }))
            }),
            providesTags: (result, error, id) => [{ type: 'Gallery', id }, { type: 'Gallery', id: 'LIST' }],
        }),

        // get all tags from a gallery's images
        getGalleryTags: builder.query<string[], string>({
            query: (galleryId) => `galleries/${galleryId}/tags`,
            providesTags: (result, error, galleryId) => [{ type: 'Gallery', id: galleryId }],
        }),

        getGalleriesByUserId: builder.query<Gallery[], string>({
            query: (userId) => `users/${userId}/galleries`, // This calls the correct, efficient API endpoint
            transformResponse: (response: Gallery[]): Gallery[] => response.map(gallery => ({
                ...gallery,
                imageUrl: toStaticUrl(gallery.imageUrl)
            })),
            providesTags: (result) => [
                { type: "Gallery", id: "gallery-list" },
                ...(result?.map((gallery) => ({ type: "Gallery" as const, id: gallery._id })) || [])
            ]
        }),

        getGalleriesByUserIdPaginated: builder.query<PaginatedResults<Gallery>, { userId: string, page?: number, limit?: number, query?: string }>({
            query: ({ userId, page, limit, query }) => ({
                url: `/users/${userId}/galleries`,
                params: { page, limit, query }
            }),
            transformResponse: (response: PaginatedResults<Gallery>): PaginatedResults<Gallery> => ({
                ...response,
                docs: response.docs.map(img => ({
                    ...img,
                    imageUrl: toStaticUrl(img.imageUrl)
                }))
            }),
            providesTags: (result) => [
                { type: "Gallery", id: "gallery-list" },
                ...(result?.docs.map((gallery) => ({ type: "Gallery" as const, id: gallery._id })) || [])
            ]
        }),

        getFavoriteGalleriesByUserId: builder.query<Gallery[], string>({
            query: (userId) => `/users/${userId}/favorite-galleries`,
            transformResponse: (response: Gallery[]): Gallery[] => response.map(gallery => ({
                ...gallery,
                imageUrl: toStaticUrl(gallery.imageUrl)
            })),
            providesTags: (result, error, userId) => [{ type: 'Gallery', id: `gallery-favorites-${userId}` }],
        }),

        getFavoriteGalleriesByUserIdPaginated: builder.query<PaginatedResults<Gallery>, { userId: string, page?: number, limit?: number, query?: string }>({
            query: ({ userId, page, limit, query }) => ({
                url: `/users/${userId}/favorite-galleries`,
                params: { page, limit, query }
            }),
            transformResponse: (response: PaginatedResults<Gallery>): PaginatedResults<Gallery> => ({
                ...response,
                docs: response.docs.map(img => ({
                    ...img,
                    imageUrl: toStaticUrl(img.imageUrl)
                }))
            }),
            providesTags: (result, error, arg) => [
                { type: "Gallery", id: `gallery-favorites-${arg.userId}` },
                ...(result?.docs.map((gallery) => ({ type: "Gallery" as const, id: gallery._id })) || [])
            ]
        }),

        createNewGallery: builder.mutation<Gallery, Partial<Gallery>>({
            query: (newGallery) => ({
                url: 'galleries',
                method: 'POST',
                body: newGallery,
            }),
            transformResponse: (response: Gallery): Gallery => ({
                ...response,
                imageUrl: toStaticUrl(response.imageUrl)
            }),
            invalidatesTags: [
                { type: 'Gallery', id: 'gallery-list' },
                { type: "Gallery", id: "SEARCH_LIST_GALLERY" }
            ],
        }),

        // Based on the EditGalleryDetailsPage, which uses this mutation, if you provide data for a field (for example: description, comments), then it replaces everything that is currently in the database with the data you provide.
        // For example, if there are already 5 comments and you use this mutation and provide one comment, then the original 5 comments will be deleted.
        // However, if you do not provide any comments, but you provide a description, then the comments will not be removed (only the description will be replaced, everything else will remain the same)
        updateGalleryDetails: builder.mutation<Gallery, { galleryId: string; changes: FormData }>({
            query: ({ galleryId, changes }) => ({
                url: `galleries/${galleryId}`,
                method: 'PATCH',
                body: changes,
            }),
            invalidatesTags: (result, error, arg) => [
                { type: 'Gallery', id: arg.galleryId },
                { type: "Gallery", id: "SEARCH_LIST_GALLERY" }
            ],
        }),

        addImagesToGallery: builder.mutation<Gallery, { galleryId: string; changes: FormData }>({
            query: ({ galleryId, changes }) => ({
                url: `galleries/${galleryId}`,
                method: 'PATCH',
                body: changes,
            }),
            invalidatesTags: (result, error, arg) => [{ type: 'Gallery', id: arg.galleryId }],
        }),

        deleteGallery: builder.mutation<void, { galleryId: string; userId: string }>({
            query: ({ galleryId, userId }) => ({
                url: `galleries/${galleryId}`,
                method: 'DELETE',
            }),
            invalidatesTags: (result, error, arg) => [
                { type: 'Gallery', id: arg.galleryId },
                { type: 'Gallery', id: `gallery-list` },
                { type: "Gallery", id: "SEARCH_LIST_GALLERY" }
            ],
        }),

        addCommentToGallery: builder.mutation<Comment, { galleryId: string; comment: Partial<Comment> }>({
            query: ({ galleryId, comment }) => ({
                url: `galleries/${galleryId}/comments`,
                method: 'POST',
                body: comment,
            }),
            invalidatesTags: (result, error, arg) => [{ type: 'Gallery', id: arg.galleryId }],
        }),

        deleteComment: builder.mutation<void, { galleryId: string; commentId: string; userId: string }>({
            query: ({ galleryId, commentId, userId }) => ({
                url: `galleries/${galleryId}/comments/${commentId}`,
                method: 'DELETE',
                //body: { userId }
            }),
            invalidatesTags: (result, error, arg) => [{ type: 'Gallery', id: arg.galleryId }],
        }),

        toggleGalleryLike: builder.mutation<void, { galleryId: string; userId: string }>({
            query: ({ galleryId, userId }) => ({
                url: `galleries/${galleryId}/like`,
                method: 'POST',
                // body: { userId },
            }),
            invalidatesTags: (result, error, arg) => [
                { type: 'Gallery', id: arg.galleryId },
                { type: 'Gallery', id: `gallery-favorites-${arg.userId}` },
                { type: "Gallery", id: "SEARCH_LIST_GALLERY" }
            ],
        }),
    }),
    overrideExisting: false,
});


export const {
    useGetGalleriesQuery,
    useGetGalleryByIdQuery,
    useGetGalleriesByUserIdQuery,
    useGetFavoriteGalleriesByUserIdQuery,
    useGetGalleryTagsQuery,
    useCreateNewGalleryMutation,
    useUpdateGalleryDetailsMutation,
    useDeleteGalleryMutation,
    useAddCommentToGalleryMutation,
    useDeleteCommentMutation,
    useToggleGalleryLikeMutation,
    useGetGalleriesByUserIdPaginatedQuery,
    useGetFavoriteGalleriesByUserIdPaginatedQuery,
    useLazyGetGalleryByIdQuery
} = galleriesApi;