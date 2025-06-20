import { useLocation, useNavigate } from 'react-router-dom'

import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { toggleImageLike } from '@/features/userImages/imagesslice'
import { addCommentToImage, selectImageById } from '@/features/userImages/imagesslice'

import { BasicConfirm } from './BasicConfirm'
import ImageDetail from './ImageDetail'
import LikeButton from './LikeButton'
import CommentsList from './CommentsList'
import { useEffect, useState } from 'react'

// side panel ref: https://www.w3schools.com/howto/tryit.asp?filename=tryhow_js_sidenav
export const ImageSidePanel = ({ imageId, currentUser, isEditing, handleRemove }:
    { imageId:number, currentUser:string, isEditing:boolean, handleRemove: () => void}) => {
    const [visible, setVisible] = useState(true);
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const location = useLocation()
    const image = useAppSelector((state) => selectImageById(state, imageId));
    const isAuthenticated = currentUser !== null;

    useEffect(() => {
        if (!visible) {
            setVisible(true);
        }
    }, [image]);

    if (!image) {
        return (<p>Image not found</p>)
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
        <div className="sidenav" style={{ width: ((image && visible) ? '375px' : 0) }}>
            {image &&
                <div className="sidenavBody">
                    <div style={{ textAlign: "right" }}>
                        <button onClick={() => setVisible(false)}>
                            &times;
                        </button>
                    </div>
                    <img src={image.imageUrl} style={{width:'100%'}}/>
                    <div className = "d-flex tw:p-1.5 justify-content-between">
                        <LikeButton
                            isAuthenticated={isAuthenticated}
                            currentUser={currentUser}
                            isOwner={isOwner}
                            entityId={image.id}
                            numberLikes={image.userLikes.length}
                            onLike={(id, userId) => dispatch(toggleImageLike({ imageId: id, userId: userId }))}
                            hasLiked={() => currentUser ? image.userLikes.includes(parseInt(currentUser)) : false}
                        />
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
                            <button onClick={handleGoToImage}>Image Page</button>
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
