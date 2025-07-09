import { Fragment, useEffect, useState } from "react"
import { Button, Dropdown, DropdownButton, Form, InputGroup } from "react-bootstrap"
import { useSearchParams } from "react-router-dom"

export const Category = {
  IMAGES: "Image",
  GALLERY: "Gallery",
  USERS: "User"
}

// we don't have a date field to track most recent
export const Filter = {
  DEFAULT: "Default",
  MOST_LIKES: "Most Likes"
}

export default function SearchBar() {
  const [searchParams, setSearchParams] = useSearchParams()

  const initialCategory = searchParams.get("category") || Category.IMAGES
  const initialFilter = searchParams.get("filter") || Filter.DEFAULT
  const initialQuery = searchParams.get("query") || ""

  const [category, setCategory] = useState(initialCategory)
  const [filter, setFilter] = useState(initialFilter)
  const [searchText, setSearchText] = useState(initialQuery)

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

  return (
    <>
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
      {
        category !== Category.USERS &&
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
    </>
  )
}
