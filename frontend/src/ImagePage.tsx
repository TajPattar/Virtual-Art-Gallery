import { useParams, useNavigate } from "react-router-dom"
import { getImageDetailById } from "./api/api"
import { useEffect, useState } from "react"
import { ImageDetail } from "./ImageEditPage.js";

/*
TODO: use global state - redux/context
3 cases:
logged in and OP (original poster) -> show edit and delete buttons
logged in and not OP -> show like button (fav button -> bookmarking?)
not logged in -> do not show like, edit, delete buttons, comment textbox

logged in -> show comment textbox
*/
const isLoggedIn = true;

function ImageDetailPage() {
  const [imageDetail, setImageDetail] = useState<ImageDetail | null>(null)

  const [comment, setComment] = useState("")
  const { imageId } = useParams()
  const navigate = useNavigate()

  // TODO: duplicate code from ImageEditPage, refactor to custom hook
  useEffect(() => {
    const fetchData = async () => {
      if (!imageId) return

      const data = await getImageDetailById(parseInt(imageId))
      if (data) {
        setImageDetail(data)
      } else {
        setImageDetail(null)
        console.error(`server returned no image by given id ${imageId}`)
      }
    }

    fetchData().catch(console.error)
  }, [])

  if (!imageDetail) return (
    <div>
      "loading..."
    </div>
  )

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

  const handleLikeClicked = () => {
    // need to check if user has liked it, if liked then decrease
    // if not liked increase by 1
  }

  const handleCommentClicked = async () => {
    // call server endpoint to submit a comment
    const res = await new Promise(resolve => setTimeout(resolve, 1000));
    // on success response, update the comment locally via setImageDetails
    setComment("")
  }

  return (
    <div>
      <div>
        <img src={imageDetail.imageUrl} />
        Username
        <div>
          Likes: 0
          <button onClick={handleLikeClicked}>Like</button>
        </div>
        <h3>{imageDetail.title}</h3>
        <p>{imageDetail.description}</p>
        Tags:
        {imageDetail.tags.map(tag => (
          <div key={tag}>{tag}</div>
        ))}
        <div>
          Comments:
          {imageDetail.comments.map(commentObj => (
            <div key={commentObj.userId}>
              {/* to be replaced by a search in the db for username */}
              <p>{commentObj.userId}</p>
              <p>{commentObj.comment}</p>
            </div>
          ))}
          <textarea
            placeholder="Add comment..."
            value={comment}
            onChange={e => setComment(e.target.value)}
          />
          <button onClick={handleCommentClicked}>Comment</button>
        </div>
      </div>
      <div>
        <button>Go back to all images</button>
        {/* TODO: delete button show popup for confirmation */}
        <button>Delete image</button>
        <button onClick={() => navigate(`/images/${imageId}/edit`)}>Edit image</button>
      </div>
    </div>
  )
}

export default ImageDetailPage
