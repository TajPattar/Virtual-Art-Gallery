import { Image as imageObj } from "@/api/utils";
import { useAppDispatch } from "@/app/hooks";
import { updateImageDetails } from "@/features/userImages/imagesslice";
import { useEffect, useState } from "react";
import { Button, Card, Stack, Form, Image } from "react-bootstrap";

function ImageDetail({ image, isAuthenticated, isImageOwner, imageId }:
  { image: imageObj, isAuthenticated: boolean, isImageOwner: boolean, imageId: string }
) {
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [tags, setTags] = useState<string[]>([])
  const dispatch = useAppDispatch()

  useEffect(() => {
    if (image) {
      setTitle(image.title)
      setDescription(image.description)
      setTags(image.tags)
    }
  }, [])

  const handleSubmitEditChanges = () => {
    // maybe check here if values changed to prevent a redundant request

    const payload = {
      imageId: parseInt(imageId),
      title: title,
      description: description,
      tags: tags
    }

    // call server endpoint to update post
    dispatch(updateImageDetails(payload))

    setIsEditing(false)
  }

  return (
    <Card className="mb-3">
      <Card.Body>
        <div className="d-flex justify-content-between">
          <Stack direction="horizontal" className="">
            <Image roundedCircle src="/mockImage.jpg" className="tw:w-8" />
            {/* TODO: replace with user photo and username */}
            <span className="tw:ml-2">{image.posterId}</span>
          </Stack>
          {isAuthenticated && isImageOwner &&
            <>
              {!isEditing ?
                <Button variant="primary" onClick={() => setIsEditing(true)}>Edit Details</Button>
                :
                <Button variant="success" onClick={() => handleSubmitEditChanges()}>Confirm Changes</Button>
              }
            </>
          }
        </div>
        {!isEditing ?
          <div className="my-3">
            <Card.Title>
              <h2>{image.title}</h2>
            </Card.Title>
            <Card.Text>
              <span className="fs-5">{image.description}</span>
            </Card.Text>

            <div>
              <p className="">Tags:</p>
              {image.tags.map((tag: string) => (
                <div key={tag} className="badge bg-dark">{tag}</div>
              ))}
            </div>
          </div>
          :
          <>
            {(isAuthenticated && isImageOwner) ?
              <Form className="my-3">
                <Form.Group className="mb-3">
                  <Form.Label>Title</Form.Label>
                  <Form.Control value={title} size="lg" type="text" placeholder="Title" onChange={e => setTitle(e.target.value)} />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Description</Form.Label>
                  <Form.Control as="textarea" rows={3} value={description} onChange={e => setDescription(e.target.value)} />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Tags</Form.Label>
                  {/* TODO */}
                  <div>
                    {tags.map(tag => (
                      <div key={tag} onClick={() => console.log(tag)}>{tag}</div>
                    ))}
                  </div>
                </Form.Group>
              </Form>
              :
              <h5 className="my-3">You don't have permission to edit this image.</h5>
            }
          </>
        }
      </Card.Body>

    </Card>
  )
}

export default ImageDetail