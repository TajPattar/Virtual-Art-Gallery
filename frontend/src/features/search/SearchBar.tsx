import { Fragment, useEffect, useState } from "react"
import { Button, Dropdown, DropdownButton, Form, InputGroup } from "react-bootstrap"
import { useSearchParams } from "react-router-dom"
import { QueryBar } from "./QueryBar"

export const Category = {
  IMAGES: "Image",
  GALLERY: "Gallery",
  USERS: "User",
  TAGS: "Tags"
}

export const Filter = {
  NEW: "New",
  MOST_LIKES: "Most Likes",
  OLD: "Old"
}

// mapping of categories and allowed filters
const CategoryFilters: Record<string, string[]> = {
  [Category.IMAGES]: Object.values(Filter),
  [Category.GALLERY]: Object.values(Filter),
  [Category.USERS]: [Filter.NEW, Filter.OLD],
  [Category.TAGS]: Object.values(Filter)
}

export default function SearchBar() {
  const [searchParams, setSearchParams] = useSearchParams()

  const initialCategory = searchParams.get("category") || Category.IMAGES
  const initialFilter = searchParams.get("filter") || Filter.NEW

  const [category, setCategory] = useState(initialCategory)
  const [filter, setFilter] = useState(initialFilter)

  const filterOptions = CategoryFilters[category] || []

  useEffect(() => {
    if (!filterOptions.includes(filter)) setFilter(filterOptions[0])
  }, [category])

  useEffect(() => { // dynamically re-run search when category or filter changes.
    handleSearch()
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
      <div className="mb-3 d-flex justify-content-center">
        <div className="d-flex align-items-center col col-5 col-md-4 col-lg-3 col-xl-2">
          <label htmlFor="sortby" className="tw:whitespace-nowrap me-2">Sort by:</label>
          <Form.Select
            id="sortby"
            value={filter}
            onChange={(e) => setFilter(e.target.value || Filter.NEW)}
          >
            {filterOptions.map(f => (
              <option key={f} value={f} >
                {f}
              </option>
            ))}
          </Form.Select>
        </div>
      </div>
    </>
  )
}
