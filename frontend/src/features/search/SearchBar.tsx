import { Fragment, useEffect, useState } from "react"
import { Button, Dropdown, DropdownButton, Form, InputGroup } from "react-bootstrap"
import { useSearchParams } from "react-router-dom"
import { QueryBar } from "./QueryBar"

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

  useEffect(() => { // dynamically re-run search when category or filter changes.
    if (initialQuery.trim() !== "") {
      handleSearch()
    }
  }, [category, filter]); // run when category or filter changes

  const handleSearch = () => {
    setSearchParams(prev => {
      prev.set("category", category)
      prev.set("filter", filter)
      prev.set("page", "1")
      return prev
    })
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
              Object.values(Category).map(c => (
                <Dropdown.Item
                  key={c}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </Dropdown.Item>
              ))
            }
          </DropdownButton>
          <QueryBar placeholder={`Search in ${category}`} autoFocus={true} />
        </InputGroup>
      </div>
      {/* https://getbootstrap.com/docs/5.0/components/button-group/ */}
      {
        category !== Category.USERS &&
        <div className="text-center mb-3">
          <span className="me-2">Sort by:</span>
          <div className="btn-group btn-group-sm" role="group">
            {Object.values(Filter).map(f => (
              <Fragment key={f}>
                <input
                  type="radio"
                  className="btn-check"
                  id={f}
                  checked={filter === f}
                  onChange={() => setFilter(f)}
                />
                <label className="btn btn-outline-primary" htmlFor={f}>
                  {f}
                </label>
              </Fragment>
            ))}
          </div>
        </div>
      }
    </>
  )
}
