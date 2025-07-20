import { SERVER_STATIC_URL } from "@/api/dockerenv"
import { User } from "@/features/userImages/imagesTypes"

export const toStaticUrl = (rawPath: string): string => {
  const path = rawPath?.trim()
  if (!path) return ""
  if (path.startsWith(SERVER_STATIC_URL)) return path
  // invariant to how server serves images, e.g. /foo.jpg or foo.jpg -> foo.jpg
  const cleanedPath = path.replace(/^\/+/, "")
  return `${SERVER_STATIC_URL}/${cleanedPath}`
}

export const injectStaticUrlToUser = (user: User) => ({
    ...user,
    image: toStaticUrl(user.image)
})