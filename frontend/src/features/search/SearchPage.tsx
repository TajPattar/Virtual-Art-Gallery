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

/*
why should we use query strings? -> when we click back button, search is restored
https://ui.dev/react-router-query-strings
https://medium.com/@bobjunior542/how-to-use-usesearchparams-in-react-router-6-for-url-search-parameters-c35b5d1ac01c
https://dev.to/vikram-boominathan/search-params-and-use-location-5b7h
*/

const Category = {
  IMAGES: "Image",
  GALLERY: "Gallery",
  USERS: "User"
}

// we don't have a date field to track most recent
const Filter = {
  DEFAULT: "Default",
  MOST_LIKES: "Most Likes"
}

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const initialCategory = searchParams.get("category") || Category.IMAGES
  const initialFilter = searchParams.get("filter") || Filter.DEFAULT
  const initialQuery = searchParams.get("query") || ""

  const [category, setCategory] = useState(initialCategory)
  const [filter, setFilter] = useState(initialFilter)
  const [searchText, setSearchText] = useState(initialQuery)

  const { data, error, isLoading } = useSearchQuery({
    query: searchParams.get("query") || "",
    category: searchParams.get("category") || Category.IMAGES,
    filter: searchParams.get("filter") || Filter.DEFAULT
  });  

  // console.log(data)
  // console.log(error)
  // console.log(isLoading)

  useEffect(() => { // dynamically re-run search when category or filter changes.
    if (searchText.trim() !== "") {
      setSearchParams({
        query: searchText,
        category: category,
        filter: filter
      });
    }
  }, [category, filter]); // run when category or filter changes

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      setSearchParams({
        query: searchText,
        category,
        filter
      });
    }, 300);
  
    return () => clearTimeout(delayDebounce);
  }, [searchText]);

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

  const handleSearchClick = () => {
    setSearchParams({
      query: searchText,
      category: category,
      filter: filter
    })
  }

  const handleSearchFieldKeyDown = (event: any) => {
    if (event.key === "Enter") {
      event.preventDefault()
      handleSearchClick()
    }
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
    if (searchParams.size === 0 || !searchText.trim()) {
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

    if (!hasResults && searchParams.get("query") === searchText) {
      return (
        <h3 className="text-center m-4">
          Your search for “{searchText}” didn't return any results.
        </h3>
      )
    }

    return null
  }

  return (
    <Container>
      <div className="col col-md-9 mx-auto p-3">
        <InputGroup>
          <DropdownButton
            variant="secondary"
            title={category}
          >
            {
              (Object.keys(Category) as Array<keyof typeof Category>).map(categoryKey => (
                <Dropdown.Item
                  key={categoryKey}
                  onClick={() => setCategory(Category[categoryKey])}
                >
                  {Category[categoryKey]}
                </Dropdown.Item>
              ))
            }
          </DropdownButton>
          <Form.Control autoFocus placeholder={`Search in ${category}`} value={searchText} onChange={e => setSearchText(e.target.value)} onKeyDown={handleSearchFieldKeyDown} />
          <Button variant="success" onClick={handleSearchClick}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-search" viewBox="0 0 16 16">
              <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
            </svg>
          </Button>
        </InputGroup>
      </div>
      {/* https://getbootstrap.com/docs/5.0/components/button-group/ */}
      {category !== Category.USERS &&
        <div className="text-center mb-3">
          <span className="me-2">Sort by:</span>
          <div className="btn-group btn-group-sm" role="group">
            {(Object.keys(Filter) as Array<keyof typeof Filter>).map(filterKey => (
              <Fragment key={filterKey}>
                <input
                  type="radio"
                  className="btn-check"
                  id={filterKey}
                  checked={filter === Filter[filterKey]}
                  onChange={() => setFilter(Filter[filterKey])}
                />
                <label className="btn btn-outline-primary" htmlFor={filterKey}>
                  {Filter[filterKey]}
                </label>
              </Fragment>
            ))}
          </div>
        </div>
      }
      {renderThumbnails()}
      {renderNotFound()}
    </Container>
  )
}

export default SearchPage
