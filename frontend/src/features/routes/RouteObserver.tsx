import { useRef, useEffect } from "react"
import { useDispatch } from "react-redux"
import { Location, useLocation, useNavigationType } from "react-router-dom"
import { setPreviousRoute } from "./routesslice"

// valid previous pages that can get to TO
const VALID_FROM_KEYS = [
  "/users/:userId/galleries",
  "/users/:userId/images",
  "/users/:userId/favorite-images",
  "/users/:userId/favorite-galleries",
  "/users/:userId/platform-images",
  // "/images/:imageId",
  "/search",
  "/"
]

// valid pages WITH a button to go to FROM
// note: edge case if all pages have back button, then we need a more sophisticated system
const VALID_TO_KEYS = [
  "/galleries/:galleryId",
  // "/galleries/:galleryId/map",
  "/images/:imageId",
]

export const normalizePath = (path: string): string => {
  if (/^\/images\/[^/]+$/.test(path)) {
    return "/images/:imageId";
  }

  if (/^\/galleries\/[^/]+(\/edit|\/map(\/edit)?)?$/.test(path)) {
    const suffix = path.replace(/^\/galleries\/[^/]+/, "");
    return `/galleries/:galleryId${suffix || ""}`;
  }

  if (/^\/users\/[^/]+(\/.*)?$/.test(path)) {
    const suffix = path.replace(/^\/users\/[^/]+/, "");
    return `/users/:userId${suffix || ""}`;
  }

  return path;
}

export const normalizePathWithSearch = (location: Location) => {
  return `${normalizePath(location.pathname)}${location.search}`
}

const RouteObserver = () => {
  const location = useLocation()
  const navType = useNavigationType()
  const lastLocation = useRef<string>(location.pathname + location.search)
  const lastValid = useRef<string>("/")
  const dispatch = useDispatch()

  useEffect(() => {
    const currentWithSearch = location.pathname + location.search
    const fromKey = lastValid.current
    const toKey = normalizePathWithSearch(location)

    if (VALID_FROM_KEYS.includes(normalizePath(lastLocation.current.split("?")[0]))) {
      lastValid.current = lastLocation.current
    }

    if (VALID_TO_KEYS.includes(normalizePath(location.pathname))) {
      dispatch(setPreviousRoute({ to: toKey, from: fromKey }))
    }

    lastLocation.current = currentWithSearch
  }, [location, navType, dispatch])

  return null
}

export default RouteObserver