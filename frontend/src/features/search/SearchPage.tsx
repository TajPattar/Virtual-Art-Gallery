import { useAppSelector } from "@/app/hooks"
import { Fragment, useEffect, useState } from "react"
import { InputGroup, DropdownButton, Dropdown, Form, Button, Container } from "react-bootstrap"
import { useSearchParams } from "react-router-dom"
import { selectAllImages } from "../userImages/imagesslice"
import { Thumbnail } from "@/components/ImageThumbnail"
import { ThumbnailList } from "@/components/ThumbnailList"
import { selectAllGalleries } from "../userGalleries/galleriesSlice"
import { selectAllUsers } from "../auth/authslice"
import { User, Image, Gallery } from "@/api/utils"
import UserThumbnailList from "./UserThumbnailList"

/*
why should we use query strings? -> when we click back button, search is restored
https://ui.dev/react-router-query-strings
https://medium.com/@bobjunior542/how-to-use-usesearchparams-in-react-router-6-for-url-search-parameters-c35b5d1ac01c
https://dev.to/vikram-boominathan/search-params-and-use-location-5b7h
*/

enum SearchCategory {
  IMAGES = "Images",
  GALLERY = "Galleries",
  USERS = "Users"
}

enum FilterBy {
  MOST_RECENT = "Most Recent",
  MOST_LIKES = "Most Likes"
}

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const initialCategory = searchParams.get("category") as SearchCategory || SearchCategory.IMAGES
  const initialFilter = searchParams.get("filterBy") as FilterBy || FilterBy.MOST_RECENT
  const initialQuery = searchParams.get("query") || ""

  const [category, setCategory] = useState(initialCategory)
  const [filterBy, setFilterBy] = useState(initialFilter)
  const [searchText, setSearchText] = useState(initialQuery)
  const [thumbnails, setThumbnails] = useState<Thumbnail[]>([])
  const [userThumbnails, setUserThumbnails] = useState<User[]>([]) // this is different because user does not have a thumbnail

  // this will be replaced by server filtering, so the client is not grabbing everything
  const images = useAppSelector(selectAllImages)
  const galleries = useAppSelector(selectAllGalleries)
  const users = useAppSelector(selectAllUsers)

  useEffect(() => {
    // TODO: REFACTOR
    const query = searchParams.get("query") || "";
    const category = searchParams.get("category") as SearchCategory || SearchCategory.IMAGES;
    // const keywords = tokenize(query);

    if (query) {
      setSearchText(query);
    }

    fetch("/api/search", {
      method: "POST",
      mode: "cors",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        "searchTerm": query,
        "searchCategory": category
      })
    }).then(async response => {
      const data = await response.json();

      if (!data.ok) {
        throw new Error(data.message || data);
      }

      let result;

      // TODO: Interfaces for parameter types?
      switch (category) {
        case SearchCategory.IMAGES:
          const indexedImages = data.map((image: Image) => ({
            ...image,
            toBeSearchedText: [
              image.title, image.description, ...image.tags
            ].join().toLowerCase()
          }))
          result = indexedImages.sort((a: { userLikes: string | any[] }, b: { userLikes: string | any[] }) =>
                     isUrlFilter(FilterBy.MOST_LIKES) ?
                     b.userLikes.length - a.userLikes.length : 0 // since default is most recent, we do not need to handle that
                   )
                   .map((image: { id: any; title: any; imageUrl: any; description: any; tags: any }) => (
                     { id: image.id, title: image.title, imageUrl: image.imageUrl, description: image.description, tags: image.tags }
                   ))
          setThumbnails(result);
          break;
        case SearchCategory.GALLERY:
          const indexedGalleries = data.map((gallery: Gallery) => ({
            ...gallery,
            toBeSearchedText: [
              gallery.name, gallery.description
            ].join().toLowerCase()
          }))
          result = indexedGalleries.sort((a: { userLikes: string | any[] }, b: { userLikes: string | any[] }) =>
                     isUrlFilter(FilterBy.MOST_LIKES) ?
                       b.userLikes.length - a.userLikes.length : 0 // since default is most recent, we do not need to handle that
                     )
                     .map((gallery: { id: any; name: any; image: any; description: any }) => ({ id: gallery.id, title: gallery.name, imageUrl: gallery.image, description: gallery.description, }))

          setThumbnails(result)
          break;
        case SearchCategory.USERS:
          const indexedUsers = data.map((user: User) => ({
            ...user,
            toBeSearchedText: user.username.toLowerCase()
          }));
          setUserThumbnails(indexedUsers);
          break;
        default:
          throw new Error("Invalid category.");
      }
    }).catch(error => {
      // TODO: display error in the UI
      console.error(error);
    });

    // if (isUrlCategory(SearchCategory.IMAGES)) {
    //   // TODO: REFACTOR
    //   // maybe we can simplify this
    //   if (query.trim() === "") {
    //     setThumbnails([...images] // cannot modify the original, need to make a copy
    //       .sort((a, b) => isUrlFilter(FilterBy.MOST_LIKES) ? b.userLikes.length - a.userLikes.length : 0)
    //       .map(image => ({ id: image.id, title: image.title, imageUrl: image.imageUrl, description: image.description,
    //         tags: image.tags}))
    //     )
    //     return
    //   }

    //   const indexedImages = images.map(image => ({
    //     ...image,
    //     toBeSearchedText: [
    //       image.title, image.description, ...image.tags
    //     ].join().toLowerCase()
    //   }))

    //   const result = indexedImages
    //     .filter(image => keywords.some(keyword => image.toBeSearchedText.includes(keyword)))
    //     .sort((a, b) =>
    //       isUrlFilter(FilterBy.MOST_LIKES) ?
    //         b.userLikes.length - a.userLikes.length : 0 // since default is most recent, we do not need to handle that
    //     )
    //     .map(image => ({ id: image.id, title: image.title, imageUrl: image.imageUrl, description: image.description,
    //       tags: image.tags }))

    //   setThumbnails(result)
    // } else if (isUrlCategory(SearchCategory.GALLERY)) {
    //   // TODO: REFACTOR
    //   // maybe we can simplify this
    //   if (query.trim() === "") {
    //     setThumbnails([...galleries] // cannot modify the original, need to make a copy
    //       .sort((a, b) => isUrlFilter(FilterBy.MOST_LIKES) ? b.userLikes.length - a.userLikes.length : 0)
    //       .map(gallery => ({ id: gallery.id, title: gallery.name, imageUrl: gallery.image,  description: gallery.description, }))
    //     )
    //     return
    //   }

    //   const indexedGalleries = galleries.map(gallery => ({
    //     ...gallery,
    //     toBeSearchedText: [
    //       gallery.name, gallery.description
    //     ].join().toLowerCase()
    //   }))

    //   const result = indexedGalleries
    //     .filter(gallery => keywords.some(keyword => gallery.toBeSearchedText.includes(keyword)))
    //     .sort((a, b) =>
    //       isUrlFilter(FilterBy.MOST_LIKES) ?
    //         b.userLikes.length - a.userLikes.length : 0 // since default is most recent, we do not need to handle that
    //     )
    //     .map(gallery => ({ id: gallery.id, title: gallery.name, imageUrl: gallery.image, description: gallery.description, }))

    //   setThumbnails(result)
    // } else if (isUrlCategory(SearchCategory.USERS)) {
    //   if (query.trim() === "") {
    //     setUserThumbnails(users)
    //     return
    //   }

    //   const indexedUsers = users.map(user => ({
    //     ...user,
    //     toBeSearchedText: user.username.toLowerCase()
    //   }))
    //   const filteredUsers = indexedUsers.filter(user =>
    //     keywords.some(keyword => user.toBeSearchedText.includes(keyword))
    //   )
    //   setUserThumbnails(filteredUsers)
    // } else {
    //   // category does not exist
    //   setThumbnails([])
    //   setUserThumbnails([])
    // }
  }, [searchParams])

  const handleSearchClick = () => {
    setSearchParams({
      query: searchText,
      category: category,
      filterBy: filterBy
    })
  }

  const tokenize = (input: string) => {
    return input
      .toLowerCase()
      .trim()
      .split(/[,\s]+/)
      .filter((token: string) => token.length > 0)
  }

  const handleSearchFieldKeyDown = (event: any) => {
    if (event.key === "Enter") {
      event.preventDefault()
      handleSearchClick()
    }
  }

  const isUrlCategory = (urlCategory: SearchCategory): boolean => {
    return searchParams.get("category") === urlCategory
  }

  const isUrlFilter = (urlFilter: FilterBy): boolean => {
    return searchParams.get("filterBy") === urlFilter
  }

  const renderThumbnails = () => {
    if (searchParams.size !== 0) {
      if (isUrlCategory(SearchCategory.IMAGES) || isUrlCategory(SearchCategory.GALLERY)) {
        return (
          <div>
            <ThumbnailList thumbnails={thumbnails} selecting={false} handleSelect={() => { }} isGallery={isUrlCategory(SearchCategory.GALLERY)} />
          </div>
        )
      } else if (isUrlCategory(SearchCategory.USERS)) {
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
    if (searchParams.size === 0) return

    const isUserCategory = isUrlCategory(SearchCategory.USERS);
    const isImageCategory = isUrlCategory(SearchCategory.IMAGES) || isUrlCategory(SearchCategory.GALLERY);
    const results = isUserCategory ? userThumbnails
      : isImageCategory ? thumbnails
        : null

    if (results !== null && results.length === 0 && searchParams.get("query") === searchText) {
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
              (Object.keys(SearchCategory) as Array<keyof typeof SearchCategory>).map(categoryKey => (
                <Dropdown.Item
                  key={categoryKey}
                  onClick={() => setCategory(SearchCategory[categoryKey])}
                >
                  {SearchCategory[categoryKey]}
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
      {category !== SearchCategory.USERS &&
        <div className="text-center mb-3">
          <span className="me-2">Sort by:</span>
          <div className="btn-group btn-group-sm" role="group">
            {(Object.keys(FilterBy) as Array<keyof typeof FilterBy>).map(filterKey => (
              <Fragment key={filterKey}>
                <input
                  type="radio"
                  className="btn-check"
                  id={filterKey}
                  checked={filterBy === FilterBy[filterKey]}
                  onChange={() => setFilterBy(FilterBy[filterKey])}
                />
                <label className="btn btn-outline-primary" htmlFor={filterKey}>
                  {FilterBy[filterKey]}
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
