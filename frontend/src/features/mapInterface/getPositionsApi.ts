import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { GalleryImage } from '../userImages/imagesTypes'
import { ML_URL } from '@/api/dockerenv'

export interface MLInputImage {
  imageId: string,
  imageUrl: string,
  width: number,
  height: number
}

export const GetPositionsAPI = createApi({
  reducerPath: 'GetPositionsAPI',
  baseQuery: fetchBaseQuery({ baseUrl: ML_URL }),
  endpoints: (build) => ({
    getPositionsKmeans: build.mutation<GalleryImage[], { inputImages: MLInputImage[], refImage: string }>({
      query: (body) => ({
        url: `/imgPositionsKmeans/`,
        method: "POST",
        body: body
      })
    }),
    getPositionsThemes: build.mutation<GalleryImage[], { inputImages: MLInputImage[]}>({
      query: (body) => ({
        url: `/imgPositionsTheme/`,
        method: "POST",
        body: body
      })
    }),
    generateImageData: build.mutation<{title: string; description: string; tags: string[]}, { img: string, tags: string[]}>({
      query: (body) => ({
        url: `/imgInfoGenerator/`,
        method: "POST",
        body: body
      })
    }),
  }),
})

export const {
    useGetPositionsKmeansMutation, useGetPositionsThemesMutation, useGenerateImageDataMutation
} = GetPositionsAPI