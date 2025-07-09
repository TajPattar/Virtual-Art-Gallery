import { Fragment, useEffect, useState } from "react"
import { InputGroup, DropdownButton, Dropdown, Form, Button, Container } from "react-bootstrap"
import { useSearchParams } from "react-router-dom"
import { Thumbnail } from "@/components/ImageThumbnail"
import { ThumbnailList } from "@/components/ThumbnailList"
import UserThumbnailList from "./UserThumbnailList"
import { useSearchQuery } from "./searchApi"
import Loading from "@/components/Loading"
import Error from "@/components/Error"
import { Gallery, Image, isUser, User } from "../userImages/imagesTypes"
import SearchBar, { Category, Filter } from "./SearchBar"

/*
why should we use query strings? -> when we click back button, search is restored
https://ui.dev/react-router-query-strings
https://medium.com/@bobjunior542/how-to-use-usesearchparams-in-react-router-6-for-url-search-parameters-c35b5d1ac01c
https://dev.to/vikram-boominathan/search-params-and-use-location-5b7h
*/

function SearchPage() {
  const [searchParams] = useSearchParams()

  const category = searchParams.get("category") || Category.IMAGES
  const filter = searchParams.get("filter") || Filter.DEFAULT
  const query = searchParams.get("query") || ""

  const { data, error, isLoading } = useSearchQuery({ query, category, filter })

  if (isLoading) return <Loading />
  if (error) return <Error error={error} />
  if (!data) return "NULL DATA"

  // TODO: REFACTOR
  let thumbnails: Thumbnail[] = []
  let userThumbnails: User[] = []
  if (data.category === Category.IMAGES) {
    thumbnails = (data.results as Image[]).map(image => {
      const thumbnail: Thumbnail = {
        posterId: isUser(image.posterId) ? image.posterId._id : image.posterId,
        id: image._id,
        title: image.title,
        imageUrl: image.imageUrl,
        description: image.description,
        ...(image.tags ? { tags: image.tags } : {}),
        inPlatformGallery: image.inPlatformGallery,
      }
      return thumbnail
    })
  } else if (data.category === Category.GALLERY) {
    thumbnails = (data.results as Gallery[]).map(gallery => ({
      posterId: isUser(gallery.posterId) ? gallery.posterId._id : gallery.posterId,
      id: gallery._id,
      title: gallery.name,
      imageUrl: gallery.imageUrl,
      description: gallery.description
    }));
  } else {
    userThumbnails = data.results as User[]
  }

  const isUrlCategory = (urlCategory: string): boolean => {
    return searchParams.get("category") === urlCategory
  }

  const isUrlFilter = (urlFilter: string): boolean => {
    return searchParams.get("filter") === urlFilter
  }

  const renderThumbnails = () => {
    if (searchParams.size !== 0) {
      if (isUrlCategory(Category.IMAGES) || isUrlCategory(Category.GALLERY)) {
        return (
          <div>
            <ThumbnailList thumbnails={thumbnails} selecting={false} handleSelect={() => { }} isGallery={isUrlCategory(Category.GALLERY)} />
          </div>
        )
      } else if (isUrlCategory(Category.USERS)) {
        return (
          <UserThumbnailList userThumbnails={userThumbnails} />
        )
      } else {
        // other
        return <h3 className="text-center m-4">Category "{searchParams.get("category")}" does not exist.</h3>
      }
    }
  }

  const renderNotFound = () => {
    if (searchParams.size === 0 || !query.trim()) {
      return (
        <div className="text-center mt-4">
          <h4>Start your search</h4>
          <p className="text-muted">Try searching for a keyword, user, or gallery title.</p>
        </div>
      )
    }

    const isUserCategory = isUrlCategory(Category.USERS);
    const isImageCategory = isUrlCategory(Category.IMAGES) || isUrlCategory(Category.GALLERY);
    const hasResults = isUserCategory
      ? userThumbnails.length > 0
      : isImageCategory
        ? thumbnails.length > 0
        : true

    if (!hasResults) {
      return (
        <h3 className="text-center m-4">
          Your search for "{searchParams.get("query")}" didn't return any results.
        </h3>
      )
    }

    return null
  }

  return (
    <Container>
      <SearchBar />
      
      {renderThumbnails()}
      {renderNotFound()}
    </Container>
  )
}

export default SearchPage
