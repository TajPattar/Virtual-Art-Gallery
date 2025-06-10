import { useNavigate } from 'react-router-dom'

import { useAppDispatch } from '@/app/hooks'
import { toggleImageLike } from '@/features/userImages/imagesslice'
import { addCommentToImage } from '@/features/userImages/imagesslice'

import ImageDetail from './ImageDetail'
import LikeButton from './LikeButton'
import { type Image } from '../api/utils'
import CommentsList from './CommentsList'

// side panel ref: https://www.w3schools.com/howto/tryit.asp?filename=tryhow_js_sidenav
export const ImageSidePanel = ({ image, currentUser, isEditing }:
    { image:Image, currentUser:string, isEditing:boolean }) => {

    const isAuthenticated = currentUser !== null
    const isOwner = (image && parseInt(currentUser) === image.posterId)
    
    const dispatch = useAppDispatch()
    const navigate = useNavigate()

    function handleGoToImage() {
        navigate(`/images/${image.id}`)

        // if editing, make sure to save changes before navigating
    }

    return(
        <div className="sidenav" style={{width:(image? '350px' : 0)}}>
            {image &&
                <div className="sidenavBody">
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
                        <button onClick={handleGoToImage}>View Image Page</button>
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