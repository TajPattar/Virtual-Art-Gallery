import { useEffect, useState } from "react";
import { Button, Card, Stack, Form, Badge, CloseButton, InputGroup, Modal } from "react-bootstrap";
import UserLabel from "./UserLabel";
import TagList from "./TagList";
import { User, type Image } from "@/features/userImages/imagesTypes";
import LoadingButton from "./buttons/LoadingButton";
import { TimeWrapper } from "./TimeWrapper";

import VisibilityDropdown from '@/components/buttons/VisibilityDropdown';

// NOTE: parent should provide handle function for calling api

function ImageDetail({ image, isAuthenticated, isImageOwner, imageId, onSubmitEditChanges, isUpdating, visibilityDisabled }:
  {
    image: Image,
    isAuthenticated: boolean,
    isImageOwner: boolean,
    imageId: string,
    onSubmitEditChanges: (imageId: string, title: string, description: string, tags: string[], visibility: string) => Promise<void>,
    isUpdating?: boolean,
    visibilityDisabled?: boolean
  }
) {
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [tags, setTags] = useState<string[]>([])
  const [tagField, setTagField] = useState("")
  const [visibility, setVisibility] = useState('Public');
  const [showVisibilityWarning, setShowVisibilityWarning] = useState(false);

  useEffect(() => {
    resetEditFields()
  }, [])

  const handleSubmitWithWarningCheck = () => {
    if (image.visibility === 'Public' && visibility === 'Private') {
      setShowVisibilityWarning(true);
    } else {
      handleSubmitEditChanges();
    }
  };

  const handleSubmitEditChanges = async () => {
    // since description and title are required in schema, do not submit empty strings
    if (description === "") setDescription(image.description)
    if (title === "") setTitle(image.title)

    // check here if values changed to prevent a redundant request
    if (image.description === description && image.title === title && image.tags === tags && image.visibility == visibility) {
      setIsEditing(false)
      return
    }

    await onSubmitEditChanges(imageId, title, description, tags, visibility)

    setIsEditing(false)
    setShowVisibilityWarning(false);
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
      setVisibility(image.visibility)
    }
  }

  return (
      <><Card className="mb-3 p-3 pb-0">
        <Card.Body>
          <div className="d-flex justify-content-between">
            <TimeWrapper date={image.createdAt}>
              <UserLabel userId={image.posterId as User}/>
            </TimeWrapper>

            {isAuthenticated && isImageOwner &&
                <>
                  {!isEditing ?
                      <Button variant="primary" onClick={() => setIsEditing(true)}>Edit Details</Button>
                      :
                      <div>
                        <Stack direction="horizontal">
                          <LoadingButton variant="success" onClick={handleSubmitWithWarningCheck} className="mx-3"
                                         isLoading={isUpdating}>
                            Confirm Changes
                          </LoadingButton>
                          <Button variant="secondary" onClick={handleCancelEditChanges}>Cancel</Button>
                        </Stack>
                      </div>}
                </>}
          </div>
          {image.visibility === "Private" &&
              <div className="m-2">
                <Badge bg="dark">
                  Private
                </Badge>
              </div>}
          {!isEditing ?
              <div className="my-3">
                <Card.Title>
                  <h2>{image.title}</h2>
                </Card.Title>
                <Card.Text className="tw:whitespace-pre-wrap">
                  <span className="fs-5">{image.description}</span>
                </Card.Text>

                <TagList tags={image.tags}/>
              </div>
              :
              <>
                {(isAuthenticated && isImageOwner) ?
                    <Form className="my-3">
                      <Form.Group className="mb-3">
                        <Form.Label>Title</Form.Label>
                        <Form.Control value={title} size="lg" type="text" placeholder="Title"
                                      onChange={e => setTitle(e.target.value)}/>
                      </Form.Group>
                      <Form.Group className="mb-3">
                        <Form.Label>Description</Form.Label>
                        <Form.Control as="textarea" rows={3} value={description}
                                      onChange={e => setDescription(e.target.value)}/>
                      </Form.Group>
                      <Form.Group className="mb-3">
                        <Form.Label>Tags</Form.Label>
                        <InputGroup className="mb-3">
                          <Form.Control value={tagField} type="text" placeholder="Tags"
                                        onChange={e => setTagField(e.target.value)} onKeyDown={handleTagFieldKeyDown}/>
                          <Button variant="outline-secondary" onClick={handleAddTag}>
                            Add
                          </Button>
                        </InputGroup>
                        <div className="my-2">
                          {tags.map((tag, index) => (
                              <Badge key={index} bg="dark m-1">
                                {tag}
                                <CloseButton variant="white" onClick={() => handleRemoveTag(tag)}/>
                              </Badge>
                          ))}
                        </div>
                      </Form.Group>
                      <VisibilityDropdown visibility={visibility} setVisibility={setVisibility}
                                          disabled={visibilityDisabled}/>
                    </Form>
                    :
                    <h5 className="my-3">You don't have permission to edit this image.</h5>}
              </>}
        </Card.Body>

      </Card><Modal show={showVisibilityWarning} onHide={() => setShowVisibilityWarning(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Visibility Change</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="fw-bold text-danger">Warning: Changing this image's visibility to "Private" will remove it from
            all public galleries, including the Platform Gallery.</p>
          <p>Are you sure you want to proceed?</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowVisibilityWarning(false)}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmitEditChanges}>Confirm and Save</Button>
        </Modal.Footer>
      </Modal></>

  )
}

export default ImageDetail