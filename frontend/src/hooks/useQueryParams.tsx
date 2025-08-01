import { useSearchParams } from "react-router-dom"

export function useQueryParams() {
  const [searchParams, setSearchParams] = useSearchParams()

  const query = searchParams.get("query") || ""

  const setQuery = (newQuery: string) => {
    setSearchParams(prev => {
      prev.set("query", newQuery)
      prev.set("page", "1")
      return prev
    },
      { replace: false } // users dont need to press back twice
    )
  }

  return { query, setQuery }
}