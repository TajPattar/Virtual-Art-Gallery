import { useLocation, useNavigate, useParams } from "react-router-dom"
import { selectCurrentUsername } from "../auth/authslice";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { addCommentToImage, deleteImage, selectImageById, toggleImageLike, toggleInPlatformGallery } from "./imagesslice";
import { Container, Row } from "react-bootstrap";
import CommentsList from "../../components/CommentsList";
import { RootState } from "../../app/store";
import ImageDetail from "../../components/ImageDetail";
import { ConfirmDelete } from "../../components/ConfirmDelete";
import LikeButton from "@/components/LikeButton";
import { StarButton } from "@/components/StarButton";
import BackButton from "@/components/BackButton";
import { useGetImageDetailByIdQuery } from "./imagesApi";
import Loading from "@/components/Loading";
import Error from "@/components/Error";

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

  if (!imageId) return "imageId not provided"

  const { data, error, isLoading } = useGetImageDetailByIdQuery(imageId)

  console.log("data: ", data);
  console.log("error: ", error);
  console.log("isLoading: ", isLoading);

  if (isLoading) return <Loading />
  if (error) return <Error error={error} />
  if (!data) return "NULL DATA"

  // if (!image || !imageId) return <p>Image does not exist.</p>

  // const isAuthenticated = currentUser !== null
  // const isImageOwner = currentUser === image.posterId.toString() // posterId is number, currentUser is string? -> username?

  const isAuthenticated = true
  const isImageOwner = true

  const handleDelete = () => {
    // if (!isAuthenticated || !isImageOwner) return

    // dispatch(deleteImage(parseInt(imageId)))
    // navigate("/")
  }

  return (
    <Container>
      <BackButton />
      <Row>
        <div className="d-flex justify-content-center">
          <img src={data.imageUrl} className="tw:w-full tw:md:w-90" />
        </div>
        <div className="d-flex justify-content-between my-2">
          <div>
            <LikeButton
              isAuthenticated={isAuthenticated}
              currentUser={currentUser}
              isOwner={isImageOwner}
              entityId={data._id}
              numberLikes={data.userLikes.length}
              onLike={(id, userId) => dispatch(toggleImageLike({ imageId: id, userId: userId }))}
              hasLiked={() => currentUser ? data.userLikes.includes(currentUser) : false}
            />
            &nbsp;
            {isImageOwner &&
              <StarButton
                isStarred={data.inPlatformGallery}
                onStar={() => dispatch(toggleInPlatformGallery(data._id))}
              />
            }
          </div>
          {isAuthenticated && isImageOwner &&
            <>
              <ConfirmDelete numDeleting={-1} handleDelete={handleDelete} />
            </>
          }
        </div>

        {/* <ImageDetail image={data} isAuthenticated={isAuthenticated} isImageOwner={isImageOwner} imageId={imageId} /> */}

        {/* <CommentsList
          isAuthenticated={isAuthenticated}
          currentUser={currentUser}
          comments={data.comments}
          entityId={data._id}
          onAddComment={(id, comment) => dispatch(addCommentToImage({ imageId: id, comment: comment }))}
        /> */}

      </Row>
    </Container>
  )
}

export default ImageDetailsPage




