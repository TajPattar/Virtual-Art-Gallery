import { useAppSelector } from "@/app/hooks"
import { useEffect, useState } from "react"
import { InputGroup, DropdownButton, Dropdown, Form, Button, Container, Card, CardSubtitle, CardText, Stack, Image } from "react-bootstrap"
import { Link, useSearchParams } from "react-router-dom"
import { selectAllImages } from "../userImages/imagesslice"
import { Thumbnail } from "@/components/ImageThumbnail"
import { ThumbnailList } from "@/components/ThumbnailList"
import { selectAllGalleries } from "../userGalleries/galleriesSlice"
import { selectAllUsers } from "../auth/authslice"
import { User } from "@/api/utils"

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

function SearchPage() {
  const [category, setCategory] = useState(SearchCategory.IMAGES)
  const [searchParams, setSearchParams] = useSearchParams()
  const [thumbnails, setThumbnails] = useState<Thumbnail[]>([])
  const [userThumbnails, setUserThumbnails] = useState<User[]>([]) // this is different because user does not have a thumbnail
  const [searchText, setSearchText] = useState("")

  // this will be replaced by server filtering, so the client is not grabbing everything
  const images = useAppSelector(selectAllImages)
  const galleries = useAppSelector(selectAllGalleries)
  const users = useAppSelector(selectAllUsers)

  useEffect(() => {
    // type guard function
    const isSearchCategory = (s: string): s is SearchCategory => {
      return (Object.values(SearchCategory) as string[]).includes(s)
    }

    const categoryParam = searchParams.get("category")
    if (categoryParam && isSearchCategory(categoryParam)) {
      const castedCategory: SearchCategory = categoryParam
      setCategory(castedCategory)
    }
  }, [])

  useEffect(() => {
    const keywords = tokenize(searchText)

    if (isUrlCategory(SearchCategory.IMAGES)) {
      // maybe we can simplify this
      if (searchText.trim() === "") {
        setThumbnails(images.map(image => ({ id: image.id, title: image.title, imageUrl: image.imageUrl })))
        return
      }

      const indexedImages = images.map(image => ({
        ...image,
        toBeSearchedText: [
          image.title, image.description, ...image.tags
        ].join().toLowerCase()
      }))
      const filteredImages = indexedImages.filter(image =>
        keywords.some(keyword => image.toBeSearchedText.includes(keyword))
      )
      setThumbnails(filteredImages.map(image => ({ id: image.id, title: image.title, imageUrl: image.imageUrl })))
    } else if (isUrlCategory(SearchCategory.GALLERY)) {
      if (searchText.trim() === "") {
        setThumbnails(galleries.map(gallery => ({ id: gallery.id, title: gallery.name, imageUrl: gallery.image })))
        return
      }

      const indexedGalleries = galleries.map(gallery => ({
        ...gallery,
        toBeSearchedText: [
          gallery.name, gallery.description
        ].join().toLowerCase()
      }))
      const filteredGalleries = indexedGalleries.filter(gallery =>
        keywords.some(keyword => gallery.toBeSearchedText.includes(keyword))
      )
      setThumbnails(filteredGalleries.map(gallery => ({ id: gallery.id, title: gallery.name, imageUrl: gallery.image })))
    } else if (isUrlCategory(SearchCategory.USERS)) {
      if (searchText.trim() === "") {
        setUserThumbnails(users)
        return
      }

      const indexedUsers = users.map(user => ({
        ...user,
        toBeSearchedText: user.username.toLowerCase()
      }))
      const filteredUsers = indexedUsers.filter(user =>
        keywords.some(keyword => user.toBeSearchedText.includes(keyword))
      )
      setUserThumbnails(filteredUsers)
    } else {
      // category does not exist
      setThumbnails([])
      setUserThumbnails([])
    }
  }, [searchParams])

  const handleSearchClick = () => {
    setSearchParams({
      query: searchText,
      category: category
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

  const renderThumbnails = () => {
    if (searchParams.size !== 0) {
      if (isUrlCategory(SearchCategory.IMAGES) || isUrlCategory(SearchCategory.GALLERY)) {
        return (
          <div>
            <ThumbnailList thumbnails={thumbnails} selecting={false} handleSelect={() => { }} isGallery={false} />
          </div>
        )
      } else if (isUrlCategory(SearchCategory.USERS)) {
        return (
          // https://getbootstrap.com/docs/5.0/layout/grid/
          <div className="row g-3 row-cols-1 row-cols-md-2 row-cols-lg-3 row-cols-xl-4">
            {userThumbnails.map(user => (
              <div className="col" key={user.id}>
                <Card className="h-100">
                  <Card.Body>
                    <div className="d-flex flex-column flex-md-row align-items-center">
                      <Image roundedCircle src={user.image} className="me-md-3 mb-2 mb-md-0"
                        style={{ width: 100, height: 100 }} />
                      <span className="text-truncate"
                        style={{ maxWidth: "150px" }}>{user.username}</span>
                    </div>
                  </Card.Body>
                </Card>
              </div>
            ))}
          </div>
        )
      } else {
        // other
        return <h3 className="text-center">Category "{searchParams.get("category")}" does not exist.</h3>
      }
    }
  }

  return (
    <Container>
      <div className="w-75 m-auto p-4">
        <InputGroup>
          <DropdownButton
            variant="outline-secondary"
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
          <Form.Control placeholder={`Search in ${category}`} value={searchText} onChange={e => setSearchText(e.target.value)} onKeyDown={handleSearchFieldKeyDown} />
          <Button variant="outline-success" onClick={handleSearchClick}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-search" viewBox="0 0 16 16">
              <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
            </svg>
          </Button>
        </InputGroup>
      </div>
      {renderThumbnails()}
      {(category === SearchCategory.IMAGES || category === SearchCategory.GALLERY) &&
        thumbnails.length === 0 &&
        searchParams.size !== 0 &&
        searchText === searchParams.get("query") &&
        <div>
          <h3 className="text-center">Your search for "{searchText}" didn't return any results.</h3>
        </div>
      }
    </Container>
  )
}

export default SearchPage