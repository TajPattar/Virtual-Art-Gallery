import { useParams, Link } from "react-router-dom"
import { selectCurrentUsername } from "./features/auth/authslice";
import { useAppDispatch, useAppSelector } from "./app/hooks";
import { selectImageById, toggleLike } from "./features/userImages/imagesslice";
import { Container, Row, Button, Card } from "react-bootstrap";
import CommentsList from "./components/CommentsList";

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

  const handleDelete = () => {
    console.log("opening delete popup");
  }

  return (
    <Container>
      <Button variant="primary" className="my-2">Back to All Images</Button>
      <Row>
        <div className="d-flex justify-content-center">
          <img src={image.imageUrl} className="tw:w-full tw:md:w-150" />
        </div>
        <div className="d-flex justify-content-end my-2">
          {/* TODO: delete button show popup for confirmation */}
          {isAuthenticated && isImageOwner &&
            <>
              <Link to={`/images/${imageId}/edit`}>
                <Button variant="primary">Edit image</Button>
              </Link>
              <Button variant="danger" onClick={() => handleDelete()}>Delete Image</Button>
            </>
          }
        </div>

        <Card className="mb-3">
          <Card.Body>
            <Card.Title>
              <h2>{image.title}</h2>
            </Card.Title>
            <Card.Text>
              <span className="fs-5">{image.description}</span>
            </Card.Text>

            {/* TODO: replace with user photo and username */}
            <div>
              Username
            </div>
            <div>
              <div>
                Likes: {image.userLikes.length}
              </div>
              <div>
                {isAuthenticated && !isImageOwner &&
                  <Button variant={image.userLikes.includes(parseInt(currentUser)) ? "danger" : "outline-danger"} onClick={handleLike}>Like</Button>
                }
              </div>
            </div>
            <div>
              <p className="">Tags:</p>
              {image.tags.map(tag => (
                <div key={tag} className="badge bg-dark">{tag}</div>
              ))}
            </div>
          </Card.Body>
        </Card>

        <CommentsList isAuthenticated={isAuthenticated} image={image} currentUser={currentUser} />

      </Row>
    </Container>
  )
}

export default ImagePage


