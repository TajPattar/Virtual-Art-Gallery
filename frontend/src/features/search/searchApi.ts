import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// TODO: move these to utils, also fix when merging
const SERVER_URL = "http://localhost:5000/api"

type Categories = "Image" | "Gallery" | "User"

type SearchResult = {
  category: Categories,
  results: User[] | Image[] | Gallery[]
}

export interface User {
  _id: string;
  username: string;
  image: string;
  bio: string
}

export interface Comment {
  _id: string;
  userId: User | string;
  comment: string;
}

export interface Image {
  _id: string;
  posterId: User | string;
  imageUrl: string;
  title: string;
  description: string;
  tags: string[];
  comments: Comment[];
  userLikes: string[]; // if not populated
  width: number;
  height: number;
  inPlatformGallery: boolean
}

export interface GalleryImage {
  imageId: Image | string // if not populated
  rotation: number;
  positionX: number;
  positionY: number;
  width: number;
  height: number;
}

export interface Gallery {
  _id: string;
  imageUrl: string;
  name: string;
  posterId: User | string;
  description: string;
  comments: Comment[];
  userLikes: string[];
  images: GalleryImage[];
  backgroundEffects: {
    stars: boolean,
    effect2: boolean
  };
  backgroundColor: string;
  backgroundImage: string;
  backgroundImageCols: number;
  backgroundImageRows: number;
}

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
    }),
  }),
})

export const { useSearchQuery } = SearchApi