import { useNavigate, useParams } from "react-router-dom"
import { selectCurrentUsername, userLoggedIn } from "../auth/authslice";
import { useAppSelector } from "../../app/hooks";
import { Container, Row } from "react-bootstrap";
import CommentsList from "../../components/CommentsList";
import ImageDetail from "../../components/ImageDetail";
import { ConfirmDelete } from "../../components/ConfirmDelete";
import LikeButton from "@/components/LikeButton";
import { StarButton } from "@/components/StarButton";
import BackButton from "@/components/BackButton";
import { useAddCommentToImageMutation, useDeleteImageByIdMutation, useGetImageDetailByIdQuery, useToggleImageInPlatformGalleryMutation, useToggleImageLikeMutation, useUpdateImageByIdMutation } from "./imagesApi";
import Loading from "@/components/Loading";
import Error from "@/components/Error";
import { useDispatch } from "react-redux";
import { useEffect } from "react";
import { isUser } from "./imagesTypes";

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

  // TODO: remove
  // const dispatch = useDispatch()
  // useEffect(() => {
  //   dispatch(userLoggedIn({ user: "6866fefc56c8dbcf291da3ef" }));
  // }, [])

  // const { imageId } = useParams()
  // const currentUser = useAppSelector(selectCurrentUsername)

  // const navigate = useNavigate()

  // if (!imageId) return "imageId not provided"

  // const { data, error, isLoading } = useGetImageDetailByIdQuery(imageId)
  // const [addComment] = useAddCommentToImageMutation()
  // const [toggleLike] = useToggleImageLikeMutation()
  // const [toggleInPlatformGallery] = useToggleImageInPlatformGalleryMutation()
  // const [deleteImage] = useDeleteImageByIdMutation()
  // const [updateImage] = useUpdateImageByIdMutation()

  // if (isLoading) return <Loading />
  // if (error) return <Error error={error} />
  // if (!data) return "NULL DATA"

  // // TODO: user auth
  // const isAuthenticated = currentUser !== null
  // const isImageOwner = currentUser === (isUser(data.posterId) ? data.posterId._id : data.posterId)

  // // const isAuthenticated = true
  // // const isImageOwner = true

  // const handleDelete = () => {
  //   if (!isAuthenticated || !isImageOwner) return

  //   deleteImage({ imageId })
  //   navigate("/")
  // }

  // const handleAddComment = (id: string, comment: { userId: string, comment: string }) => {
  //   if (!isAuthenticated || !currentUser) return
  //   // TODO: refactor comments list to let the parent handle the authentication/permissions
  //   addComment({ imageId: id, userId: comment.userId, comment: comment.comment })
  // }

  // const handleLike = () => {
  //   if (!isAuthenticated || !currentUser || isImageOwner) return
  //   // TODO: refactor like button to let the parent handle the authentication/permissions
  //   toggleLike({ userId: currentUser, imageId })
  // }

  // const handleStar = () => {
  //   if (!isAuthenticated || !isImageOwner || !currentUser) return
  //   toggleInPlatformGallery({ userId: currentUser, imageId })
  // }

  // const handleEdit = (imageId: string, title: string, description: string, tags: string[]) => {
  //   if (!isAuthenticated || !isImageOwner || !currentUser) return
  //   updateImage({ userId: currentUser, imageId, title, description, tags })
  // }

  // return (
  //   <Container>
  //     <BackButton />
  //     <Row>
  //       <div className="d-flex justify-content-center">
  //         <img src={data.imageUrl} className="tw:w-full tw:md:w-90" />
  //       </div>
  //       <div className="d-flex justify-content-between my-2">
  //         <div>
  //           <LikeButton
  //             isAuthenticated={isAuthenticated}
  //             currentUser={currentUser}
  //             isOwner={isImageOwner}
  //             entityId={data._id}
  //             numberLikes={data.userLikes.length}
  //             onLike={handleLike}
  //             hasLiked={() => currentUser ? data.userLikes.includes(currentUser) : false}
  //           />
  //           &nbsp;
  //           {isImageOwner &&
  //             <StarButton
  //               isStarred={data.inPlatformGallery}
  //               onStar={handleStar}
  //             />
  //           }
  //         </div>
  //         {isAuthenticated && isImageOwner &&
  //           <>
  //             <ConfirmDelete numDeleting={-1} handleDelete={handleDelete} />
  //           </>
  //         }
  //       </div>

  //       <ImageDetail
  //         image={data}
  //         isAuthenticated={isAuthenticated}
  //         isImageOwner={isImageOwner}
  //         imageId={imageId}
  //         onSubmitEditChanges={handleEdit}
  //       />

  //       <CommentsList
  //         isAuthenticated={isAuthenticated}
  //         currentUser={currentUser}
  //         comments={data.comments}
  //         entityId={data._id}
  //         onAddComment={handleAddComment}
  //       />

  //     </Row>
  //   </Container>
  // )
}

export default ImageDetailsPage




