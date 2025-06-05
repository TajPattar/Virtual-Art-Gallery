import { useParams, useNavigate } from "react-router-dom"
import { useEffect, useState } from "react"
import { useAppDispatch, useAppSelector } from "./app/hooks"
import { selectCurrentUsername } from "./features/auth/authslice"
import { selectImageById, updateImageDetails } from "./features/userImages/imagesslice"

/*
Edit Image Page
  Form for changing title/description/tags, plus button to “confirm changes” and redirect back to individual image page
*/

function ImageEditPage() {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [tags, setTags] = useState<string[]>([])
  const { imageId } = useParams<{ imageId: string }>()
  const navigate = useNavigate()
  const currentUser = useAppSelector(selectCurrentUsername)
  const dispatch = useAppDispatch()
  // we should not pass image by props, user can go to this page via routing
  const image = useAppSelector(state => imageId ? selectImageById(state, parseInt(imageId)) : undefined)

  useEffect(() => {
    if (image) {
      setTitle(image.title)
      setDescription(image.description)
      setTags(image.tags)
    }
  }, [])

  if (!image) return <p>Loading...</p>
  const isImageOwner = currentUser === image.posterId.toString()

  if (!imageId) return <p>Image id does not exist.</p>
  if (!isImageOwner) return <p>You don't have permission to edit this image.</p>

  const handleSubmitEditChanges = (event: any) => {
    event.preventDefault()

    const payload = {
      imageId: parseInt(imageId),
      title: title,
      description: description,
      tags: tags
    }

    // call server endpoint to update post
    dispatch(updateImageDetails(payload))

    navigate(`/images/${imageId}`)
  }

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
          placeholder="description"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />
        {/* TODO: Removing/adding tags */}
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