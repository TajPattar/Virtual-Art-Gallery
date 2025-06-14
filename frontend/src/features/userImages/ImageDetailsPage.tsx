import { Link, useLocation, useNavigate, useParams } from "react-router-dom"
import { selectCurrentUsername } from "../auth/authslice";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { addCommentToImage, deleteImage, selectImageById, toggleImageLike, toggleInPlatformGallery } from "./imagesslice";
import { Container, Row, Button, Stack } from "react-bootstrap";
import CommentsList from "../../components/CommentsList";
import { RootState } from "../../app/store";
import ImageDetail from "../../components/ImageDetail";
import { ConfirmDelete } from "../../components/ConfirmDelete";
import LikeButton from "@/components/LikeButton";
import { StarButton } from "@/components/StarButton";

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
  const location = useLocation()

  if (!image || !imageId) return <p>Image does not exist.</p>

  const isAuthenticated = currentUser !== null
  const isImageOwner = currentUser === image.posterId.toString() // posterId is number, currentUser is string? -> username?

  const handleDelete = () => {
    if (!isAuthenticated || !isImageOwner) return

    dispatch(deleteImage(parseInt(imageId)))
    navigate("/")
  }

  const handleBack = () => {
    const fromPath = location.state?.from;
    if (fromPath) {
      navigate(fromPath);
    } else {
      navigate(`/users/${image.posterId}/images`); // Default route if no 'from' path
    }
  }

  return (
    <Container>
      {/* If there are more ways to go to this image details page, need to check more robustly via location.state
      Currently, only image clicked on gallery has state, so if state is also passed from all images page, this would have unexpected "Back to Gallery" */}
      <Button variant="primary" className="my-2" onClick={handleBack}>
        {location.state ?
          <>Back to Gallery</> :
          <>Back to Images</>}
      </Button>
      <Row>
        <div className="d-flex justify-content-center">
          <img src={image.imageUrl} className="tw:w-full tw:md:w-90" />
        </div>
        <div className="d-flex justify-content-between my-2">
          <div>
            <LikeButton
              isAuthenticated={isAuthenticated}
              currentUser={currentUser}
              isOwner={isImageOwner}
              entityId={image.id}
              numberLikes={image.userLikes.length}
              onLike={(id, userId) => dispatch(toggleImageLike({ imageId: id, userId: userId }))}
              hasLiked={() => currentUser ? image.userLikes.includes(parseInt(currentUser)) : false}
            />
            &nbsp;
            {isImageOwner &&
              <StarButton
                isStarred = {image.inPlatformGallery}
                onStar = {() => dispatch(toggleInPlatformGallery(image.id))}
              />
            }
          </div>
          {isAuthenticated && isImageOwner &&
            <>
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




