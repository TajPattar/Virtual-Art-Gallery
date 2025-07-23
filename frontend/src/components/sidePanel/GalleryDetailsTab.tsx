import { Gallery, isUser, User } from '@/features/userImages/imagesTypes';
import LikeButton from '../buttons/LikeButton';
import UserLabel from '../UserLabel';
import CommentsList from '../CommentsList';
import { useAddCommentToGalleryMutation, useToggleGalleryLikeMutation } from '@/features/userGalleries/galleriesAPI';
import { toast } from 'react-toastify';

export const GalleryDetailsTab = ({ isEditing, gallery, currentUser }:
    { isEditing: boolean, gallery: Gallery, currentUser: string | null }) => {

    const isAuthenticated = currentUser !== null;
    const posterId = (isUser(gallery.posterId) ? gallery.posterId._id : gallery.posterId)
    const isOwner = (gallery && currentUser === posterId)
    const [toggleLike, { isLoading: isTogglingLike }] = useToggleGalleryLikeMutation()
    const [addComment, { isLoading: isAddingComment }] = useAddCommentToGalleryMutation()

    const handleLike = () => {
        if (!isAuthenticated || !currentUser || !gallery._id) return;
        toggleLike({ galleryId: gallery._id, userId: currentUser });
    };

    const handleAddComment = async (id: string, comment: { userId: string, comment: string }) => {
        if (!isAuthenticated) return;
        try {
            await addComment({ galleryId: id, comment }).unwrap()
        } catch (err) {
            console.error(err);
            toast("Unable to comment. Please try again later.", { type: "error" });
        }
    };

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
            {!isEditing &&
                <LikeButton
                    isAuthenticated={isAuthenticated}
                    currentUserId={currentUser}
                    isOwner={isOwner}
                    entityId={gallery._id}
                    numberLikes={gallery.userLikes.length}
                    onLike={handleLike}
                    hasLiked={() => currentUser ? gallery.userLikes.includes(currentUser) : false}
                    isLoading={isTogglingLike}
                />}
            {/* fix this formatting later, ideally looks like image details tabs */}
            <div className="p-3">
                <div>
                    <UserLabel userId={gallery.posterId as User} />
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
                    currentUserId={currentUser}
                    comments={gallery.comments}
                    entityId={gallery._id}
                    onAddComment={handleAddComment}
                    isAddingComment={isAddingComment}
                />
            }
        </>
    )
}
