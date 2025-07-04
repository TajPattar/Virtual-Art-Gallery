import { type Gallery } from '@/api/utils'
import { useAppDispatch } from '@/app/hooks'
// import { addCommentToGallery, selectGalleryById, toggleGalleryLike } from '@/features/userGalleries/galleriesSlice';

import { BasicConfirm } from "./BasicConfirm";
import LikeButton from './LikeButton';
import UserLabel from './UserLabel';
import CommentsList from './CommentsList';

export const GalleryDetailsTab = ({ isEditing, gallery, currentUser, handleSave,  handleLike,
                                      handleAddComment }:
    { isEditing: boolean, gallery: Gallery, currentUser: string, handleSave: () => void,
        handleLike: () => void,
        handleAddComment: (entityId: string, comment: { userId: string, comment: string }) => void  }) => {

    const isAuthenticated = currentUser !== null;
    const isOwner = (gallery && currentUser === gallery.posterId)
   // const dispatch = useAppDispatch()


    return (
        <>
            <div>
                {gallery.imageUrl &&
                    <img
                        src={gallery.imageUrl}
                        alt="Gallery Thumbnail"
                        className="img-fluid"
                    />
                }
            </div>
            {isEditing &&
                <div className="d-flex p-1 justify-content-between">
                    <div className="p-1">
                        <BasicConfirm
                            title="Save & Exit"
                            body="Save changes made to gallery? You will be sent back to the Gallery Details Page afterwards."
                            disabled={false}
                            handleConfirm={handleSave}
                        />
                    </div>
                    <div className="p-1">
                        <BasicConfirm
                            title="New Image Positions"
                            body="Generate new image positions using ML? WARNING: This will change all your current image positions!"
                            disabled={false}
                            handleConfirm={() => { }}
                        />
                    </div>
                </div>
            }
            {!isEditing &&
                <LikeButton
                    isAuthenticated={isAuthenticated}
                    currentUser={currentUser}
                    isOwner={isOwner}
                    entityId={gallery._id}
                    numberLikes={gallery.userLikes.length}
                   // onLike={(id, userId) => dispatch(toggleGalleryLike({ galleryId: id, userId: userId }))}
                    onLike={handleLike}
                    hasLiked={() => currentUser ? gallery.userLikes.includes(currentUser) : false}
                />}
            {/* fix this formatting later, ideally looks like image details tabs */}
            <div className="p-3">
                <div>
                    <UserLabel userId={gallery.posterId} />
                </div>
                <div>
                    <h2 className="mb-3">{gallery.name}</h2>
                    <p className="text-secondary mb-4 tw:whitespace-pre-wrap">
                        {gallery.description}
                    </p>
                </div>
            </div>
            {!isEditing &&
                <CommentsList
                    isAuthenticated={isAuthenticated}
                    currentUser={currentUser}
                    comments={gallery.comments}
                    entityId={gallery._id}
                   // onAddComment={(id, comment) => dispatch(addCommentToGallery({ galleryId: id, comment: comment }))}
                    onAddComment={handleAddComment}
                />
            }
        </>
    )
}