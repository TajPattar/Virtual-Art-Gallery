import { useSearchParams } from "react-router-dom"

export function usePaginationParams(defaultPage = 1, defaultLimit = 48) {
  const [params, setParams] = useSearchParams()

  const page = parseInt(params.get("page") ?? "") || defaultPage
  const limit = parseInt(params.get("limit") ?? "") || defaultLimit

  const setPage = (newPage: number) => {
    setParams({ page: newPage.toString(), limit: limit.toString() })
  }

  const setLimit = (newLimit: number) => {
    setParams({ page: "1", limit: newLimit.toString() })
  }

  return { page, setPage, limit, setLimit }
}