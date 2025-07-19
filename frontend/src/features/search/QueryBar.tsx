import { useQueryParams } from "@/hooks/useQueryParams"
import { useEffect, useState } from "react"
import { Button, Form } from "react-bootstrap"

// this only handles the query part

export const QueryBar = ({ placeholder, autoFocus = false }: { placeholder?: string, autoFocus?: boolean }) => {
  const { query, setQuery } = useQueryParams()

  const [searchText, setSearchText] = useState(query)

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      handleSearch()
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchText]);

  const handleSearch = () => {
    setQuery(searchText)
  }

  const handleSearchFieldKeyDown = (event: any) => {
    if (event.key === "Enter") {
      event.preventDefault()
      handleSearch()
    }
  }

  return (
    <>
      <Form.Control autoFocus={autoFocus} placeholder={placeholder} value={searchText} onChange={e => setSearchText(e.target.value)} onKeyDown={handleSearchFieldKeyDown} />
      <Button variant="primary" onClick={handleSearch}>
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-search" viewBox="0 0 16 16">
          <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
        </svg>
      </Button>
    </>
  )
}