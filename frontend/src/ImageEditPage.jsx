import { useParams, useNavigate } from "react-router-dom"
import { getImageDetailById } from "./api/api"
import { useEffect, useState } from "react"

function ImageEditPage() {
  const [imageDetail, setImageDetail] = useState(null)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [tags, setTags] = useState([])
  const { imageId } = useParams()
  const navigate = useNavigate()

  useEffect(() => {
    const fetchData = async () => {
      const data = await getImageDetailById(parseInt(imageId))
      setImageDetail(data)
    }

    fetchData().catch(console.error)
  }, [])

  useEffect(() => {
    if (imageDetail) {
      setTitle(imageDetail.title)
      setDescription(imageDetail.description)
      setTags(imageDetail.tags)
    }
  }, [imageDetail])

  const handleSubmitEditChanges = async event => {
    event.preventDefault()

    const objectToSend = {
      id: imageDetail.id,
      title: title,
      description: description,
      tags: tags
    }
    // call server endpoint to update post
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log("sent object:" + JSON.stringify(objectToSend));
    
    navigate(`/images/${imageDetail.id}`)
  }

  /*
  Edit Image Page
  Form for changing title/description/tags, plus button to “confirm changes” and redirect back to individual image page
  */

  if (!imageDetail) return (
    <div>
      "loading..."
    </div>
  )

  return (
    <div>
      <form onSubmit={handleSubmitEditChanges}>
        Title:
        <input
          type="text"
          placeholder="title"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
        <textarea
          type="text"
          placeholder="description"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />
        Tags:
        <div>
          {tags.map(tag => (
            <div key={tag} onClick={() => console.log(tag)}>{tag}</div>
          ))}
        </div>
        <button>Confirm changes</button>
      </form >
    </div >
  )
}

export default ImageEditPage