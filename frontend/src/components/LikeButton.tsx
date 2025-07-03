import { Button } from "react-bootstrap"

function LikeButton({ isAuthenticated, currentUser, isOwner, numberLikes, entityId, onLike, hasLiked }:
  {
    isAuthenticated: boolean,
    currentUser: string | null,
    isOwner: boolean,
    entityId: string,
    numberLikes: number,
   // onLike: (entityId: string, userId: string) => void, //I think this can just be => void since parent component knows id??
    onLike: () => void
    hasLiked: () => boolean
  }
) {

  const handleLike = () => {
    if (!isAuthenticated || !currentUser || isOwner) return

    // entityId is of Comment.id or Gallery.id
    // onLike(entityId, parseInt(currentUser))
    onLike();
  }

  const getSvg = () => {
    if (hasLiked()) {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-heart-fill" viewBox="0 0 16 16">
          <path fillRule="evenodd" d="M8 1.314C12.438-3.248 23.534 4.735 8 15-7.534 4.736 3.562-3.248 8 1.314" />
        </svg>
      )
    } else {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-heart" viewBox="0 0 16 16">
          <path d="m8 2.748-.717-.737C5.6.281 2.514.878 1.4 3.053c-.523 1.023-.641 2.5.314 4.385.92 1.815 2.834 3.989 6.286 6.357 3.452-2.368 5.365-4.542 6.286-6.357.955-1.886.838-3.362.314-4.385C13.486.878 10.4.28 8.717 2.01zM8 15C-7.333 4.868 3.279-3.04 7.824 1.143q.09.083.176.171a3 3 0 0 1 .176-.17C12.72-3.042 23.333 4.867 8 15" />
        </svg>
      )
    }
  }

  const getClass = () => {
    if (!isAuthenticated || isOwner) return "outline-danger disabled"
    let className = ""
    if (hasLiked()) {
      className = "danger"
    } else {
      className = "outline-danger"
    }
    return className
  }

  return (
    <Button variant={getClass()} onClick={handleLike} className="">
      {getSvg()}
      <span className="p-2">Like</span>
      {numberLikes}
    </Button>
  )
}

export default LikeButton