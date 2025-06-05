import { useParams, useNavigate, Link } from "react-router-dom"
import { useState } from "react"
import { selectCurrentUsername } from "./features/auth/authslice";
import { useAppDispatch, useAppSelector } from "./app/hooks";
import { addCommentToImage, selectImageById, toggleLike } from "./features/userImages/imagesslice";

/*
Individual image page
  Same image details component as in the gallery?
  Button for going back to all images
  Button for deleting image
  Use the same confirm image deletion popup when press “delete”?
  Button for editing image -> redirects to edit image page
  Option for liking/commenting image
  Display likes and comments of image
*/

function ImagePage() {
  const [comment, setComment] = useState("")
  const { imageId } = useParams()
  const currentUser = useAppSelector(selectCurrentUsername)
  const image = useAppSelector(state => imageId ? selectImageById(state, parseInt(imageId)) : undefined)
  const dispatch = useAppDispatch()

  if (!image) return <p>Loading...</p>
  if (!imageId) return <p>Image id does not exist.</p>

  const isAuthenticated = currentUser !== null
  const isImageOwner = currentUser === image.posterId.toString() // posterId is number, currentUser is string? -> username?

  const handleLike = () => {
    if (!isAuthenticated) return

    dispatch(toggleLike({ imageId: parseInt(imageId), userId: parseInt(currentUser) }))
  }

  const handleComment = () => {
    if (!isAuthenticated || comment === "") return

    // call server endpoint to submit a comment
    // on success response, update the comment locally
    setComment("")
    const payload = {
      imageId: parseInt(imageId),
      comment: { userId: parseInt(currentUser), comment: comment }
    }
    // get error? or only for server request?
    dispatch(addCommentToImage(payload))
  }

  const handleDelete = () => {
    console.log("opening delete popup");
  }

  return (
    <div>
      <div>
        <button>Go Back to All Images</button>
        <img src={image.imageUrl} />
        <div>
          {/* TODO: delete button show popup for confirmation */}
          {isAuthenticated && isImageOwner &&
            <>
              <button onClick={() => handleDelete()}>Delete Image</button>
              <Link to={`/images/${imageId}/edit`}>
                <button>Edit image</button>
              </Link>
            </>
          }
        </div>
        {/* TODO: replace with user photo and username */}
        Username
        <div>
          Likes: {image.userLikes.length}
          {isAuthenticated && !isImageOwner &&
            <button onClick={handleLike}>Like</button>
          }
        </div>
        <h3>{image.title}</h3>
        <p>{image.description}</p>
        Tags:
        {image.tags.map(tag => (
          <div key={tag}>{tag}</div>
        ))}
        <div>
          Comments:
          {isAuthenticated ?
            <>
              <textarea
                placeholder="Add comment..."
                value={comment}
                onChange={e => setComment(e.target.value)}
              />
              <button onClick={handleComment}>Comment</button>
            </>
            :
            <p>Please login to comment.</p>
          }
          {image.comments.map((commentObj, index) => (
            <div key={index}>
              {/* TODO: replace with user photo and username */}
              <p>{commentObj.userId}</p>
              <p>{commentObj.comment}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default ImagePage
