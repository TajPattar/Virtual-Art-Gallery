import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { Gallery, Image, PaginatedResults, User } from "../userImages/imagesTypes";
import { toStaticUrl } from "@/api/urls";
import { SERVER_URL } from "@/api/dockerenv";
import { api } from "@/api/api";
import { Category } from "./SearchBar";

type Categories = "Image" | "Gallery" | "User"

type SearchResult = {
  category: Categories,
  results: User[] | Image[] | Gallery[]
}

interface SearchPaginatedResults<T> extends PaginatedResults<T> {
  category: Categories
}

export const SearchApi = api.injectEndpoints({
  endpoints: build => ({

    // legacy
    search: build.query<SearchResult, { query?: string, category: string, filter?: string }>({
      query: ({ query, category, filter }) => ({
        url: "/search",
        // https://redux-toolkit.js.org/rtk-query/api/fetchBaseQuery#setting-the-query-string
        params: { query, category, filter },
      }),
      transformResponse: (response: SearchResult): SearchResult => {
        switch (response.category) {
          case "User":
            return {
              ...response,
              results: (response.results as User[]).map((user) => ({
                ...user,
                image: toStaticUrl(user.image),
              })),
            };
          case "Image":
            return {
              ...response,
              results: (response.results as Image[]).map((image) => ({
                ...image,
                imageUrl: toStaticUrl(image.imageUrl),
              })),
            };
          case "Gallery":
            return {
              ...response,
              results: (response.results as Gallery[]).map((gallery) => ({
                ...gallery,
                imageUrl: toStaticUrl(gallery.imageUrl),
              })),
            };
          default:
            return response;
        }
      },
      providesTags: (result) =>
        result ?
          [{ type: result?.category, id: `SEARCH_LIST_${result?.category.toUpperCase()}` },
          ...(result?.results.map(r => ({ type: result.category, id: r._id })) || [])]
          : []
    }),

    searchPaginated: build.query<SearchPaginatedResults<Image | Gallery | User>, { query?: string, category: string, filter?: string, page?: number, limit?: number }>({
      query: ({ query, category, filter, page, limit }) => ({
        url: "/search",
        // https://redux-toolkit.js.org/rtk-query/api/fetchBaseQuery#setting-the-query-string
        params: { query, category, filter, page, limit },
      }),
      transformResponse: (response: SearchPaginatedResults<Image | Gallery | User>): SearchPaginatedResults<Image | Gallery | User> => {
        switch (response.category) {
          case "User":
            return {
              ...response,
              docs: (response.docs as User[]).map((user) => ({
                ...user,
                image: toStaticUrl(user.image),
              })),
            };
          case "Image":
            return {
              ...response,
              docs: (response.docs as Image[]).map((image) => ({
                ...image,
                imageUrl: toStaticUrl(image.imageUrl),
              })),
            };
          case "Gallery":
            return {
              ...response,
              docs: (response.docs as Gallery[]).map((gallery) => ({
                ...gallery,
                imageUrl: toStaticUrl(gallery.imageUrl),
              })),
            };
          default:
            return response;
        }
      },
      providesTags: (result) =>
        result ?
          [{ type: result?.category, id: `SEARCH_LIST_${result?.category.toUpperCase()}` },
          ...(result?.docs.map(r => ({ type: result.category, id: r._id })) || [])]
          : []
    }),
  }),
  overrideExisting: false
})

export const {
  useSearchQuery,
  useSearchPaginatedQuery
} = SearchApi