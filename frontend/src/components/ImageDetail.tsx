import { Image as imageObj } from "@/api/utils";
import { useAppDispatch } from "@/app/hooks";
import { updateImageDetails } from "@/features/userImages/imagesslice";
import { useEffect, useState } from "react";
import { Button, Card, Stack, Form, Image, Badge, CloseButton, InputGroup } from "react-bootstrap";

function ImageDetail({ image, isAuthenticated, isImageOwner, imageId }:
  { image: imageObj, isAuthenticated: boolean, isImageOwner: boolean, imageId: string }
) {
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [tags, setTags] = useState<string[]>([])
  const [tagField, setTagField] = useState("")
  const dispatch = useAppDispatch()

  useEffect(() => {
    resetEditFields()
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

  const handleTagFieldKeyDown = (event: any) => {
    if (event.key === "Enter") {
      event.preventDefault()
      handleAddTag()
    }
  }

  const handleAddTag = () => {
    const newTag = tagField.trim()
    if (newTag && !tags.includes(newTag)) {
      setTags([newTag, ...tags])
    }
    setTagField("")
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove))
  }

  const handleCancelEditChanges = () => {
    setIsEditing(false)
    resetEditFields()
  }

  const resetEditFields = () => {
    if (image) {
      setTitle(image.title)
      setDescription(image.description)
      setTags(image.tags)
      setTagField("")
    }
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
                <div>
                  <Stack direction="horizontal">
                    <Button variant="success" onClick={() => handleSubmitEditChanges()} className="mx-3">Confirm Changes</Button>
                    <Button variant="secondary" onClick={() => handleCancelEditChanges()}>Cancel</Button>
                  </Stack>
                </div>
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
              {image.tags.map((tag, index) => (
                <Badge key={index} bg="dark m-1">
                  {tag}
                </Badge>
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
                  <InputGroup className="mb-3">
                    <Form.Control value={tagField} type="text" placeholder="Tags" onChange={e => setTagField(e.target.value)} onKeyDown={handleTagFieldKeyDown} />
                    <Button variant="outline-secondary" onClick={handleAddTag}>
                      Add
                    </Button>
                  </InputGroup>
                  <div className="my-2">
                    {tags.map((tag, index) => (
                      <Badge key={index} bg="dark m-1">
                        {tag}
                        <CloseButton variant="white" onClick={() => handleRemoveTag(tag)} />
                      </Badge>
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