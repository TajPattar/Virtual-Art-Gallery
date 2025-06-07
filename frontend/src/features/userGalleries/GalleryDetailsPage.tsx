import { useAppDispatch, useAppSelector } from '@/app/hooks';
import CommentsList from '@/components/CommentsList';
import LikeButton from '@/components/LikeButton';
import UserLabel from '@/components/UserLabel';
import { selectCurrentUsername } from '@/features/auth/authslice';
import { addCommentToGallery, selectGalleryById, toggleGalleryLike } from '@/features/userGalleries/galleriesSlice';
import React from 'react';
import { Button } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router-dom';

//TODO for now all the buttons are the same colour.
// Do we want to have different colours for Enter Gallery, Edit Gallery and Edit Gallery details??
// Possibly Green fpr Enter Gallery and yellow for others?

// interface GalleryData {
//     title: string;
//     description: string;
//     likes: number;
//     comments: Array<{
//         user: string;
//         text: string;
//     }>;
// }

// This is pretty much same as IndivudalGalleryPageUserLoggedIn but only 1 button
// Are we fine with the single button here being blue? Or should all enter gallery buttons be green?

function GalleryDetailsPage() {
    const navigate = useNavigate();
    const { galleryId } = useParams()
    const currentUser = useAppSelector(selectCurrentUsername)
    const gallery = useAppSelector(state => selectGalleryById(state, Number(galleryId)))
    const dispatch = useAppDispatch()

    if (!gallery || !galleryId) return <h3>Gallery does not exist.</h3>

    const isAuthenticated = currentUser !== null
    const isGalleryOwner = currentUser === gallery.posterId.toString() // posterId is number, currentUser is string? -> username?

    // const [gallery, setGallery] = React.useState<GalleryData>({
    //     title: "Gallery Title",
    //     description: "Description will go here",
    //     likes: 1000000000000000,
    //     comments: [
    //         { user: "Example user 1", text: "comment will go here" },
    //         { user: "2nd Example user", text: "for now just did 2 users for example" }
    //     ]
    // });

    return (
        // Asked different AI's to show different proportions and adjusted accordingly, If thumbnail seems to big or dispraportionate can change
        <div className="d-flex flex-column p-4" style={{ boxSizing: 'border-box' }}>
            <div className="row" style={{ flex: '1 1 auto', marginBottom: '1rem' }}>
                {/* Upper Left - Thumbnail */}
                <div className="col-md-8 d-flex justify-content-center align-items-start">
                    <div className="border border-dark p-5 w-100 h-100 text-center" style={{ display: 'flex', flexDirection: 'column' }}>
                        <img
                            src={gallery.image}
                            alt="Gallery Thumbnail"
                            className="img-fluid"
                            style={{
                                maxHeight: '80vh',
                                width: 'auto',
                                objectFit: 'cover',
                                borderRadius: '8px',
                                flex: '1 1 auto'
                            }}
                        />
                    </div>
                </div>

                {/* Right - User Info */}
                <div className='col-md-4 d-flex flex-column justify-content-start'>
                    <div>
                        <Button variant="primary" className="my-2" onClick={() => navigate(`/users/${gallery.posterId}/galleries`)}>Back to All Galleries</Button>
                    </div>
                    <div className="d-flex flex-column justify-content-start pt-4">
                        <div className="d-flex align-items-center mb-3">
                            <UserLabel userId={gallery.posterId} />
                        </div>
                        <h2 className="mb-3">{gallery.name}</h2>
                        <p className="text-secondary mb-4 tw:whitespace-pre-wrap">
                            {gallery.description}
                        </p>

                        {/* Likes and Comments Section */}
                        <div className="border-top pt-3 mb-4">
                            <div className='mb-3'>
                                <LikeButton
                                    isAuthenticated={isAuthenticated}
                                    currentUser={currentUser}
                                    isOwner={isGalleryOwner}
                                    entityId={gallery.id}
                                    numberLikes={gallery.userLikes.length}
                                    onLike={(id, userId) => dispatch(toggleGalleryLike({ galleryId: id, userId: userId }))}
                                    hasLiked={() => currentUser ? gallery.userLikes.includes(parseInt(currentUser)) : false}
                                />
                            </div>
                            <CommentsList
                                isAuthenticated={isAuthenticated}
                                currentUser={currentUser}
                                comments={gallery.comments}
                                entityId={gallery.id}
                                onAddComment={(id, comment) => dispatch(addCommentToGallery({ galleryId: id, comment: comment }))}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="row mt-4 sticky-bottom bg-body-tertiary">

                <div className="col d-flex justify-content-between">
                    <button className="btn btn-primary w-25" onClick={() => navigate(`/galleries/${galleryId}/personal-gallery`)}>Enter Gallery</button>
                    {isAuthenticated && isGalleryOwner &&
                        <>
                            <button
                                className="btn btn-primary w-25"
                                onClick={() => navigate(`/galleries/${galleryId}/edit-personal-gallery`)}>
                                Edit Gallery Map
                            </button>
                            <button
                                className="btn btn-primary w-25"
                                onClick={() => navigate(`/galleries/${galleryId}/edit`)}>
                                Edit Gallery Details
                            </button>
                        </>
                    }
                </div>
            </div>
        </div>
    );
};

export default GalleryDetailsPage;