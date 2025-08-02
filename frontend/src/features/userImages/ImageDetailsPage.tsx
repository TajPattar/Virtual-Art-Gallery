import { useNavigate, useParams } from "react-router-dom"
import { selectCurrentUserId } from "../auth/authslice";
import { selectCurrentUser } from "../auth/authslice";
import { useAppSelector } from "../../app/hooks";
import { Badge, Container, Row, Modal, Form, Button, Image } from "react-bootstrap";
import CommentsList from "../../components/CommentsList";
import ImageDetail from "../../components/ImageDetail";
import { ConfirmDelete } from "../../components/ConfirmDelete";
import LikeButton from "@/components/buttons/LikeButton";
import { StarButton } from "@/components/StarButton";
import BackButton from "@/components/buttons/BackButton";
import { useDeleteCommentFromImageMutation, useAddCommentToImageMutation, useDeleteImageByIdMutation, useGetImageDetailByIdQuery, useToggleImageInPlatformGalleryMutation, useToggleImageLikeMutation, useUpdateImageByIdMutation } from "./imagesApi";
import Loading from "@/components/Loading";
import Error from "@/components/Error";
import { isUser } from "./imagesTypes";
import { toast } from "react-toastify";
import { useState } from "react";
import { useUpdateUserPreferencesMutation } from "../users/usersApi";
import ImageModal from "@/components/ImageModal";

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
  const currentUserId = useAppSelector(selectCurrentUserId)
  const currentUser = useAppSelector(selectCurrentUser);

  const navigate = useNavigate()

  if (!imageId) return "imageId not provided"

  const { data, error, isLoading } = useGetImageDetailByIdQuery(imageId)
  const [addComment, { isLoading: isAddingComment }] = useAddCommentToImageMutation()
  const [toggleLike, { isLoading: isTogglingLike }] = useToggleImageLikeMutation()
  const [toggleInPlatformGallery, { isLoading: isTogglingPlatformGallery }] = useToggleImageInPlatformGalleryMutation()
  const [deleteImage, { isLoading: isDeleting }] = useDeleteImageByIdMutation()
  const [updateImage, { isLoading: isUpdating }] = useUpdateImageByIdMutation()
  const [deleteComment, { isLoading: isDeletingComment }] = useDeleteCommentFromImageMutation();
  const [isEditingImage, setIsEditingImage] = useState(false)
  const [updateUserPreferences] = useUpdateUserPreferencesMutation();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [dontWarnAgain, setDontWarnAgain] = useState(false);
  const [imageFullscreenModal, setImageFullscreenModal] = useState(false)

  if (isLoading) return <Loading />
  if (error) return <Error error={error} />
  if (!data) return "NULL DATA"

  //const isAuthenticated = currentUserId !== null
  // const isImageOwner = currentUserId === (isUser(data.posterId) ? data.posterId._id : data.posterId)
  const isAuthenticated = currentUser !== null;
  const isImageOwner = currentUser?._id === (isUser(data.posterId) ? data.posterId._id : data.posterId);

  const handleDelete = async () => {
    if (!isAuthenticated || !isImageOwner) return

    try {
      await deleteImage({ imageId }).unwrap()
      navigate(`/users/${currentUserId}/images`)
    } catch (err) {
      console.error(err);
      toast("Unable to delete image. Please try again later.", { type: "error" });
    }
  }

  const handleAddComment = async (id: string, comment: { userId: string, comment: string }) => {
    if (!isAuthenticated || !currentUserId) return
    // TODO: refactor comments list to let the parent handle the authentication/permissions
    try {
      await addComment({ imageId: id, comment: comment.comment }).unwrap()
    } catch (err) {
      console.error(err)
      toast("Unable to comment. Please try again later.", { type: "error" });
    }
  }

  const handleLike = () => {
    if (!isAuthenticated || !currentUserId) return
    // TODO: refactor like button to let the parent handle the authentication/permissions
    toggleLike({ imageId })
  }

  /* const handleStar = () => {
     if (!isAuthenticated || !isImageOwner || !currentUserId) return
     toggleInPlatformGallery({ imageId })
   }*/

  const handleStar = () => {
    if (!isAuthenticated || !isImageOwner || !currentUser) return;

    if (data.visibility === 'Private' || (currentUser.warnOnPlatformGallery && !data.inPlatformGallery)) {
      setShowConfirmModal(true);
    } else {
      toggleInPlatformGallery({ imageId });
    }
  };

  const handleConfirm = async () => {
    toggleInPlatformGallery({ imageId });
    if (dontWarnAgain && currentUser?._id) {
      await updateUserPreferences({ userId: currentUser._id, warnOnPlatformGallery: false });
    }
    setShowConfirmModal(false);
  };


  const handleEdit = async (imageId: string, title: string, description: string, tags: string[], visibility: string) => {
    if (!isAuthenticated || !isImageOwner || !currentUserId) return
    try {
      await updateImage({ imageId, title, description, tags, visibility }).unwrap()
    } catch (err) {
      console.error(err);
      toast("Unable to update image. Please try again later.", { type: "error" });
    }
  }

  const handleDeleteComment = async (commentId: string) => {
    if (!imageId) return;
    try {
      await deleteComment({ imageId, commentId }).unwrap();
    } catch (err) {
      console.error('Failed to delete comment: ', err);
      toast("Unable to delete comment. Please try again later.", { type: "error" });
    }
  };

  return (
    <Container>
      <BackButton />
      <Row>
        <div
          className="d-flex justify-content-center tw:relative tw:hover:bg-gray-50 tw:rounded tw:p-3 tw:group tw:hover:cursor-pointer tw:m-1"
          onClick={() => setImageFullscreenModal(true)}
        >
          <img
            src={data.imageUrl}
            className="tw:block tw:max-h-[70vh] tw:max-w-full tw:cursor-pointer"
          />
          <div className="tw:absolute tw:top-0 tw:right-0 tw:group-hover:opacity-100 tw:opacity-0 tw:transition-opacity tw:text-center tw:m-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" className="bi bi-zoom-in tw:drop-shadow-white tw:drop-shadow-md" viewBox="0 0 16 16">
              <path fillRule="evenodd" d="M6.5 12a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11M13 6.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0" />
              <path d="M10.344 11.742q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1 6.5 6.5 0 0 1-1.398 1.4z" />
              <path fillRule="evenodd" d="M6.5 3a.5.5 0 0 1 .5.5V6h2.5a.5.5 0 0 1 0 1H7v2.5a.5.5 0 0 1-1 0V7H3.5a.5.5 0 0 1 0-1H6V3.5a.5.5 0 0 1 .5-.5" />
            </svg>
          </div>
        </div>
        <div className="d-flex justify-content-between my-2">
          <div>
            <LikeButton
              isAuthenticated={isAuthenticated}
              currentUserId={currentUserId}
              isOwner={isImageOwner}
              entityId={data._id}
              numberLikes={data.userLikes.length}
              onLike={handleLike}
              hasLiked={() => currentUserId ? data.userLikes.includes(currentUserId) : false}
              isLoading={isTogglingLike}
            />
            &nbsp;
            {isImageOwner &&
              <StarButton
                isStarred={data.inPlatformGallery}
                onStar={handleStar}
                isLoading={isTogglingPlatformGallery}
              />
            }
          </div>
          {isAuthenticated && isImageOwner &&
            <>
              <ConfirmDelete
                numDeleting={-1}
                handleDelete={handleDelete}
                isDeleting={isDeleting}
              />
            </>
          }
        </div>

        <ImageDetail
          image={data}
          isAuthenticated={isAuthenticated}
          isImageOwner={isImageOwner}
          imageId={imageId}
          onSubmitEditChanges={handleEdit}
          isUpdating={isUpdating}
          visibilityDisabled={false}
          isEditing={isEditingImage}
          setIsEditing={setIsEditingImage}
        />

        <CommentsList
          isAuthenticated={isAuthenticated}
          currentUserId={currentUserId}
          comments={data.comments}
          entityId={data._id}
          onAddComment={handleAddComment}
          isAddingComment={isAddingComment}
          onDeleteComment={handleDeleteComment}
          isDeletingComment={isDeletingComment}
        />

      </Row>
      <Modal show={showConfirmModal} onHide={() => setShowConfirmModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Share to Platform Gallery</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to add this image to the public Platform Gallery?</p>
          {data.visibility === 'Private' && (
            <p className="text-danger fw-bold">
              Warning: This image is currently private. Adding it to the Platform Gallery will make it public.
            </p>
          )}
          <Form.Check
            type="checkbox"
            id="dont-warn-again-checkbox"
            label="Do not warn me in the future"
            checked={dontWarnAgain}
            onChange={(e) => setDontWarnAgain(e.target.checked)}
          />
          <small className="text-muted">
            You can change this setting later on your profile page.
          </small>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowConfirmModal(false)}>Cancel</Button>
          <Button variant="primary" onClick={handleConfirm}>Confirm</Button>
        </Modal.Footer>
      </Modal>

      <ImageModal src={data.imageUrl} show={imageFullscreenModal} onClose={() => setImageFullscreenModal(false)} />
    </Container>
  )
}

export default ImageDetailsPage
