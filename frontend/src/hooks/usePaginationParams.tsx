import { useSearchParams } from "react-router-dom"

export function usePaginationParams(defaultPage = 1, defaultLimit = 48) {
  const [searchParams, setSearchParams] = useSearchParams()

  const page = parseInt(searchParams.get("page") ?? "") || defaultPage
  const limit = parseInt(searchParams.get("limit") ?? "") || defaultLimit

  const setPage = (newPage: number) => {
    setSearchParams(prev => {
      prev.set("page", newPage.toString())
      prev.set("limit", limit.toString())
      return prev
    })
  }

  const setLimit = (newLimit: number) => {
    setSearchParams(prev => {
      prev.set("page", "1")
      prev.set("limit", newLimit.toString())
      return prev
    })
  }

  return { page, setPage, limit, setLimit }
}