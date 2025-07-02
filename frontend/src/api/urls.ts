import { SERVER_STATIC_URL } from "@/api/dockerenv"

export const toStaticUrl = (path: string): string => {
  if (!path) return ""
  // invariant to how server serves images, e.g. /foo.jpg or foo.jpg -> foo.jpg
  const cleanedPath = path.startsWith("/") ? path.slice(1) : path
  return `${SERVER_STATIC_URL}/${cleanedPath}`
}
