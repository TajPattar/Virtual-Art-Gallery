import { useParams, useNavigate } from "react-router-dom"
import { getImageDetailById } from "./api/api"
import { useEffect, useState } from "react"

function ImageDetailPage() {
  const [imageDetail, setImageDetail] = useState(null)
  const { imageId } = useParams()
  const navigate = useNavigate()

  useEffect(() => {
    const fetchData = async () => {
      const data = await getImageDetailById(parseInt(imageId))
      setImageDetail(data)
    }

    fetchData().catch(console.error)
  }, [])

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
  if (!imageDetail) return (
    <div>
      "loading..."
    </div>
  )

  return (
    <div>
      <div>
        <img src={imageDetail.imageUrl} />
        Username
        favorite
        Likes: 0
        <h3>{imageDetail.title}</h3>
        <p>{imageDetail.description}</p>
        Tags:
        {imageDetail.tags.map(tag => (
          <div key={tag}>{tag}</div>
        ))}
        Comments:
        {imageDetail.comments.map(commentObj => (
          <div key={commentObj.userId}>
            {/* to be replaced by a search in the db for username */}
            <p>{commentObj.userId}</p>
            <p>{commentObj.comment}</p>
          </div>
        ))}
      </div>
      <div>
        <button>Go back to all images</button>
        <button>Delete image</button>
        <button onClick={() => navigate(`/images/${imageId}/edit`)}>Edit image</button>
      </div>
    </div>
  )
}

export default ImageDetailPage
