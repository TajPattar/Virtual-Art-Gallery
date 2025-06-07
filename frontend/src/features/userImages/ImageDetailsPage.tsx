import { Link, useNavigate, useParams } from "react-router-dom"
import { selectCurrentUsername } from "../auth/authslice";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { addCommentToImage, deleteImage, selectImageById, toggleLike } from "./imagesslice";
import { Container, Row, Button, Stack } from "react-bootstrap";
import CommentsList from "../../components/CommentsList";
import { RootState } from "../../app/store";
import ImageDetail from "../../components/ImageDetail";
import { ConfirmDelete } from "../../components/ConfirmDelete";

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

function ImageDetailsPage() {
  const { imageId } = useParams()
  const currentUser = useAppSelector(selectCurrentUsername)
  const image = useAppSelector((state: RootState) => imageId ? selectImageById(state, parseInt(imageId)) : undefined)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  if (!image || !imageId) return <p>Image does not exist.</p>

  const isAuthenticated = currentUser !== null
  const isImageOwner = currentUser === image.posterId.toString() // posterId is number, currentUser is string? -> username?

  const handleLike = () => {
    if (!isAuthenticated) return

    dispatch(toggleLike({ imageId: parseInt(imageId), userId: parseInt(currentUser) }))
  }

  const handleDelete = () => {
    if (!isAuthenticated || !isImageOwner) return

    dispatch(deleteImage(parseInt(imageId)))
    navigate("/")
  }

  return (
    <Container>
      <Link to={`/users/${image.posterId}/images`}>
        <Button variant="primary" className="my-2">Back to All Images</Button>
      </Link>
      <Row>
        <div className="d-flex justify-content-center">
          <img src={image.imageUrl} className="tw:w-full tw:md:w-90" />
        </div>
        <div className="d-flex justify-content-between my-2">
          <div>
            <Stack direction="horizontal">
              <div>
                {isAuthenticated && !isImageOwner &&
                  <Button
                    variant={image.userLikes.includes(parseInt(currentUser)) ? "danger" : "outline-danger"} onClick={handleLike}
                    className="m-1"
                  >
                    Like
                  </Button>
                }
              </div>
              <div>
                Likes: {image.userLikes.length}
              </div>
            </Stack>
          </div>
          {/* TODO: delete button show popup for confirmation */}
          {isAuthenticated && isImageOwner &&
            <>
              {/* <Button variant="danger" onClick={() => handleDelete()}>Delete Image</Button> */}
              <ConfirmDelete numDeleting={-1} handleDelete={handleDelete} />
            </>
          }
        </div>

        <ImageDetail image={image} isAuthenticated={isAuthenticated} isImageOwner={isImageOwner} imageId={imageId} />

        <CommentsList
          isAuthenticated={isAuthenticated}
          currentUser={currentUser}
          comments={image.comments}
          entityId={image.id}
          onAddComment={(id, comment) => dispatch(addCommentToImage({ imageId: id, comment: comment }))}
        />

      </Row>
    </Container>
  )
}

export default ImageDetailsPage




