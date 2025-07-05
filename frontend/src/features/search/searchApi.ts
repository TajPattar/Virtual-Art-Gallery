import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { Gallery, Image, User } from "../userImages/imagesTypes";
import { toStaticUrl } from "@/api/urls";
import { SERVER_URL } from "@/api/dockerenv";

type Categories = "Image" | "Gallery" | "User"

type SearchResult = {
  category: Categories,
  results: User[] | Image[] | Gallery[]
}

// TODO: caching

export const SearchApi = createApi({
  reducerPath: "searchApi",
  baseQuery: fetchBaseQuery({ baseUrl: SERVER_URL }),
  endpoints: build => ({
    search: build.query<SearchResult, { query?: string, category: string, filter?: string }>({
      query: ({ query, category, filter }) => ({
        url: "/search",
        // https://redux-toolkit.js.org/rtk-query/api/fetchBaseQuery#setting-the-query-string
        params: { query, category, filter },
      }),
      transformResponse: (response: SearchResult): SearchResult => {
        // Handle each category separately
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
    }),
  }),
})

export const { useSearchQuery } = SearchApi