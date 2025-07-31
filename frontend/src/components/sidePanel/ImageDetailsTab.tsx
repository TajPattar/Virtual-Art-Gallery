import { useNavigate } from 'react-router-dom'
import { Button } from 'react-bootstrap'

import { BasicConfirm } from '../BasicConfirm'
import ImageDetail from '../ImageDetail'
import LikeButton from '../buttons/LikeButton'
import CommentsList from '../CommentsList'
import Loading from '../Loading'
import Error from '../Error'
import { useDeleteCommentFromImageMutation, useAddCommentToImageMutation, useGetImageDetailByIdQuery, useToggleImageLikeMutation, useUpdateImageByIdMutation } from '@/features/userImages/imagesApi'
import { GalleryImage, isUser } from '@/features/userImages/imagesTypes'
import { toast } from 'react-toastify'
import { Dispatch, SetStateAction, useEffect, useState } from 'react'

// side panel ref: https://www.w3schools.com/howto/tryit.asp?filename=tryhow_js_sidenav
export const ImageDetailsTab = ({ imageId, currentUser, isEditing, handleRemove, handleNextImage, onTagClick, setImages }:
    {
        imageId: string | null,
        currentUser: string | null,
        isEditing: boolean,
        handleRemove: () => void,
        handleNextImage: (index: number) => void,
        onTagClick: (tag: string) => void,
        setImages?: Dispatch<SetStateAction<GalleryImage[]>>
    }) => {

    const navigate = useNavigate();
    const isAuthenticated = currentUser !== null;

    const [updateImage, { isLoading: isUpdating }] = useUpdateImageByIdMutation()
    const [toggleLike, { isLoading: isTogglingLike }] = useToggleImageLikeMutation()
    const [addComment, { isLoading: isAddingComment }] = useAddCommentToImageMutation()
    const [deleteComment, { isLoading: isDeletingComment }] = useDeleteCommentFromImageMutation();
    const [isEditingImage, setIsEditingImage] = useState(false)

    const { data, error, isLoading } = useGetImageDetailByIdQuery(imageId!, { skip: !imageId })
    const image = data

    useEffect(() => {
        setIsEditingImage(false);
    }, [image]);

    if (isLoading) return <Loading />
    if (!imageId) {
        return (<div className="p-3"><p>No image selected. Click on an image to check out image details!</p></div>)
    }
    if (error) return <Error error={error} />
    if (!image) return "NULL DATA"

    const isOwner = (currentUser === (isUser(image.posterId) ? image.posterId._id : image.posterId))

    function handleGoToImage() {
        // pass current location path so button in image details go back to gallery map
        navigate(`/images/${imageId}`)

        // if editing, make sure to save changes before navigating
    }

    function removeImage() {
        // remove image from gallery here
        handleRemove()
    }

    const handleEdit = async (imageId: string, title: string, description: string, tags: string[], visibility: string) => {
        if (!isAuthenticated || !isOwner || !currentUser) return
        try {
            await updateImage({ imageId, title, description, tags, visibility }).unwrap()

            if (setImages) {
                setImages(prevGalleryImages =>
                    prevGalleryImages.map(img =>
                        img.imageId._id === imageId
                            ? { ...img, imageId: { ...img.imageId, title, description, tags, visibility } }
                            : img
                    )
                )
            }
        } catch (err) {
            console.error(err);
            toast("Unable to update image. Please try again later.", { type: "error" });
        }
    }

    const handleLike = () => {
        if (!isAuthenticated || !currentUser || isOwner) return
        toggleLike({ imageId })
    }

    const handleAddComment = async (id: string, comment: { userId: string, comment: string }) => {
        if (!isAuthenticated || !currentUser) return
        try {
            await addComment({ imageId: id, comment: comment.comment }).unwrap()
        } catch (err) {
            console.error(err);
            toast("Unable to comment. Please try again later.", { type: "error" });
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
        <div>
            {image &&
                <div className="p-0">
                    <div className='d-flex justify-content-between'>
                        <div style={{ position: 'relative', left: 0 }}>
                            <Button onClick={() => handleNextImage(-1)}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-arrow-left" viewBox="0 0 16 16">
                                    <path fillRule="evenodd" d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8" />
                                </svg>
                                &nbsp;
                                Prev
                            </Button>
                        </div>
                        <div style={{ position: 'relative', right: 0 }}>
                            <Button onClick={() => handleNextImage(1)}>
                                Next
                                &nbsp;
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-arrow-right" viewBox="0 0 16 16">
                                    <path fillRule="evenodd" d="M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8" />
                                </svg>
                            </Button>
                        </div>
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
                                    currentUserId={currentUser}
                                    isOwner={isOwner}
                                    entityId={image._id}
                                    numberLikes={data.userLikes.length}
                                    onLike={handleLike}
                                    hasLiked={() => currentUser ? data.userLikes.includes(currentUser) : false}
                                    isLoading={isTogglingLike}
                                />
                                <Button variant="primary" onClick={handleGoToImage}>Image Page</Button>
                            </>
                        }
                    </div>
                    <div className='d-flex justify-content-center'>
                        <div style={{ width: '32vw' }}>
                            <ImageDetail
                                image={data}
                                isAuthenticated={isAuthenticated}
                                isImageOwner={isOwner}
                                imageId={imageId}
                                onSubmitEditChanges={handleEdit}
                                isUpdating={isUpdating}
                                visibilityDisabled={true}
                                onTagClick={onTagClick}
                                isEditing={isEditingImage}
                                setIsEditing={setIsEditingImage}
                            />
                        </div>
                    </div>
                    <div className='d-flex justify-content-center'>
                        <div style={{ width: '32vw' }}>
                            {!isEditing &&
                                <>
                                    <CommentsList
                                        isAuthenticated={isAuthenticated}
                                        currentUserId={currentUser}
                                        comments={image.comments}
                                        entityId={image._id}
                                        onAddComment={handleAddComment}
                                        isAddingComment={isAddingComment}
                                        onDeleteComment={handleDeleteComment}
                                        isDeletingComment={isDeletingComment}
                                    />
                                </>}
                        </div>
                    </div>
                </div>
            }
        </div>
    )
}
