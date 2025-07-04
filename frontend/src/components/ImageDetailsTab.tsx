import { useNavigate } from 'react-router-dom'
import { Button } from 'react-bootstrap'

import { useAppDispatch } from '@/app/hooks'

import { BasicConfirm } from './BasicConfirm'
import ImageDetail from './ImageDetail'
import LikeButton from './LikeButton'
import CommentsList from './CommentsList'
import Loading from './Loading'
import Error from './Error'
import { useAddCommentToImageMutation, useGetImageDetailByIdQuery, useToggleImageLikeMutation, useUpdateImageByIdMutation } from '@/features/userImages/imagesApi'

// side panel ref: https://www.w3schools.com/howto/tryit.asp?filename=tryhow_js_sidenav
export const ImageDetailsTab = ({ imageId, currentUser, isEditing, handleRemove }:
    { imageId: string, currentUser: string, isEditing: boolean, handleRemove: () => void }) => {
    // const [visible, setVisible] = useState(true);
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const isAuthenticated = currentUser !== null;

    const [updateImage] = useUpdateImageByIdMutation()
    const [toggleLike] = useToggleImageLikeMutation()
    const [addComment] = useAddCommentToImageMutation()
    const { data, error, isLoading } = useGetImageDetailByIdQuery(imageId)
    const image = data

    if (isLoading) return <Loading />
    if (error) return <Error error={error} />
    if (!data) return "NULL DATA"

    if (!image) {
        return (<p>No image selected. Click on an image to check out image details!</p>)
    }

    const isOwner = (currentUser === image.posterId)

    function handleGoToImage() {
        // pass current location path so button in image details go back to gallery map
        navigate(`/images/${imageId}`)

        // if editing, make sure to save changes before navigating
    }

    function removeImage() {
        // remove image from gallery here
        handleRemove()
    }

    const handleEdit = (imageId: string, title: string, description: string, tags: string[]) => {
        if (!isAuthenticated || !isOwner || !currentUser) return
        updateImage({ userId: currentUser, imageId, title, description, tags })
    }

    const handleLike = () => {
        if (!isAuthenticated || !currentUser || isOwner) return
        toggleLike({ userId: currentUser, imageId })
    }

    const handleAddComment = (id: string, comment: { userId: string, comment: string }) => {
        if (!isAuthenticated || !currentUser) return
        addComment({ imageId: id, userId: comment.userId, comment: comment.comment })
    }

    return (
        <div>
            {image &&
                <div className="sidenavBody">
                    <div style={{ textAlign: "right" }}>
                    </div>
                    <img src={image.imageUrl} style={{ width: '100%' }} />
                    <div className="d-flex tw:p-1.5 justify-content-between">
                        {isOwner && isEditing &&
                            <>
                                <BasicConfirm
                                    title="Remove"
                                    body="Remove this image from the gallery?"
                                    disabled={false}
                                    handleConfirm={removeImage}
                                />
                                <BasicConfirm
                                    title="Image Page"
                                    body="Go to image page? (Remember to save any changes made to your gallery first!)"
                                    disabled={false}
                                    handleConfirm={handleGoToImage}
                                />
                            </>
                        }
                        {!isEditing &&
                            <>
                                <LikeButton
                                    isAuthenticated={isAuthenticated}
                                    currentUser={currentUser}
                                    isOwner={isOwner}
                                    entityId={image._id}
                                    numberLikes={data.userLikes.length}
                                    onLike={handleLike}
                                    hasLiked={() => currentUser ? data.userLikes.includes(currentUser) : false}
                                />
                                <Button variant="primary" onClick={handleGoToImage}>Image Page</Button>
                            </>
                        }
                    </div>
                    <ImageDetail
                        image={data}
                        isAuthenticated={isAuthenticated}
                        isImageOwner={isOwner}
                        imageId={imageId}
                        onSubmitEditChanges={handleEdit}
                    />
                    {!isEditing &&
                        <>
                            <CommentsList
                                isAuthenticated={isAuthenticated}
                                currentUser={currentUser}
                                comments={image.comments}
                                entityId={image._id}
                                onAddComment={handleAddComment}
                            />
                        </>}
                </div>
            }
        </div>
    )
}
