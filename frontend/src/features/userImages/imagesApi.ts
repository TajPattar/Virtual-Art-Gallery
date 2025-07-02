// https://subhranil2605.medium.com/mastering-cache-management-with-providestags-in-redux-toolkit-query-rtk-query-c9deec36b550
// https://redux-toolkit.js.org/rtk-query/overview

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { Image } from './imagesTypes'
import { toStaticUrl } from '@/api/urls'
import { SERVER_URL } from '@/api/dockerenv'

export const ImagesApi = createApi({
  reducerPath: 'ImagesApi',
  baseQuery: fetchBaseQuery({ baseUrl: SERVER_URL }), // TODO: docker env
  endpoints: (build) => ({
    getImageDetailById: build.query<Image, string>({
      query: (id) => `/images/${id}`,
      transformResponse: (response: Image): Image => ({
        // https://dev.to/lada496/rtk-query-how-to-modify-query-responses-with-transformresponse-4ikj
        ...response,
        imageUrl: toStaticUrl(response.imageUrl)
      })
    }),
  }),
})

export const { useGetImageDetailByIdQuery } = ImagesApi