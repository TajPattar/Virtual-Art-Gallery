import { useNavigate } from 'react-router-dom'
import { Button } from 'react-bootstrap'

import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { toggleImageLike } from '@/features/userImages/imagesslice'
import { addCommentToImage, selectImageById } from '@/features/userImages/imagesslice'

import { BasicConfirm } from './BasicConfirm'
import ImageDetail from './ImageDetail'
import LikeButton from './LikeButton'
import CommentsList from './CommentsList'

// side panel ref: https://www.w3schools.com/howto/tryit.asp?filename=tryhow_js_sidenav
export const ImageDetailsTab = ({ imageId, currentUser, isEditing, handleRemove }:
    { imageId:number, currentUser:string, isEditing:boolean, handleRemove: () => void}) => {
    // const [visible, setVisible] = useState(true);
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const image = useAppSelector((state) => selectImageById(state, imageId));
    const isAuthenticated = currentUser !== null;

    if (!image) {
        return (<p>No image selected. Click on an image to check out image details!</p>)
    }

    const isOwner = (image && parseInt(currentUser) === image.posterId)

    function handleGoToImage() {
        // pass current location path so button in image details go back to gallery map
        navigate(`/images/${imageId}`)

        // if editing, make sure to save changes before navigating
    }

    function removeImage() {
        // remove image from gallery here
        handleRemove()
    }

    return(
        <div>
            {image &&
                <div className="sidenavBody">
                    <div style={{ textAlign: "right" }}>
                    </div>
                    <img src={image.imageUrl} style={{width:'100%'}}/>
                    <div className = "d-flex tw:p-1.5 justify-content-between">
                        {isOwner && isEditing &&
                        <>
                        <BasicConfirm
                            title="Remove"
                            body="Remove this image from the gallery?"
                            disabled={false}
                            handleConfirm = {removeImage}
                        />
                        <BasicConfirm
                            title="Image Page"
                            body="Go to image page? (Remember to save any changes made to your gallery first!)"
                            disabled={false}
                            handleConfirm = {handleGoToImage}
                        />
                        </>
                        }
                        {!isEditing &&
                        <>
                            <LikeButton
                            isAuthenticated={isAuthenticated}
                            currentUser={currentUser}
                            isOwner={isOwner}
                            entityId={image.id}
                            numberLikes={image.userLikes.length}
                            onLike={(id, userId) => dispatch(toggleImageLike({ imageId: id, userId: userId }))}
                            hasLiked={() => currentUser ? image.userLikes.includes(parseInt(currentUser)) : false}
                        />
                        <Button variant="primary" onClick={handleGoToImage}>Image Page</Button>
                        </>
                        }
                    </div>
                    <ImageDetail
                        image={image}
                        isAuthenticated={isAuthenticated}
                        isImageOwner={isOwner}
                        imageId={image.id + ""}
                    />
                    {!isEditing &&
                    <>
                        <CommentsList
                            isAuthenticated={isAuthenticated}
                            currentUser={currentUser}
                            comments={image.comments}
                            entityId={image.id}
                            onAddComment={(id, comment) => dispatch(addCommentToImage({ imageId: id, comment: comment }))}
                        />
                    </>}
                </div>
            }
        </div>
    )
}
