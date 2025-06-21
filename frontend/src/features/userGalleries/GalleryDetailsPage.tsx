import { useAppDispatch, useAppSelector } from '@/app/hooks';
import BackButton from '@/components/BackButton';
import CommentsList from '@/components/CommentsList';
import LikeButton from '@/components/LikeButton';
import UserLabel from '@/components/UserLabel';
import { selectCurrentUsername } from '@/features/auth/authslice';
import { addCommentToGallery, selectGalleryById, toggleGalleryLike } from '@/features/userGalleries/galleriesSlice';
import { Button, Container } from 'react-bootstrap';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

function GalleryDetailsPage() {
    const navigate = useNavigate();
    const { galleryId } = useParams()
    const currentUser = useAppSelector(selectCurrentUsername)
    const gallery = useAppSelector(state => selectGalleryById(state, Number(galleryId)))
    const dispatch = useAppDispatch()
    const from = useLocation().state?.from

    if (!gallery || !galleryId) return <h3>Gallery does not exist.</h3>

    const isAuthenticated = currentUser !== null
    const isGalleryOwner = currentUser === gallery.posterId.toString() // posterId is number, currentUser is string? -> username?

    return (
        <Container>
            <div className="d-flex flex-column p-4" style={{ boxSizing: 'border-box' }}>
                <div className="row" style={{ flex: '1 1 auto', marginBottom: '1rem' }}>
                    {/* Upper Left - Thumbnail */}
                    <div className="col-md-8 d-flex justify-content-center align-items-start">
                        <div className="border border-dark p-3 w-100 h-100 text-center rounded"
                            style={{ display: 'flex', flexDirection: 'column' }}>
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
                            <BackButton />
                        </div>
                        <div className="d-flex flex-column justify-content-start pt-4">
                            <div className="d-flex align-items-center mb-3">
                                <UserLabel userId={gallery.posterId} />
                            </div>
                            <h2 className="mb-3">{gallery.name}</h2>
                            <p className="text-secondary mb-4 tw:whitespace-pre-wrap">
                                {gallery.description}
                            </p>

                            {/* likes */}
                            <div>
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
                        </div>
                    </div>
                </div>

                {/* Comments*/}
                <div className="row">
                    <div className="col">
                        <CommentsList
                            isAuthenticated={isAuthenticated}
                            currentUser={currentUser}
                            comments={gallery.comments}
                            entityId={gallery.id}
                            onAddComment={(id, comment) => dispatch(addCommentToGallery({ galleryId: id, comment: comment }))}
                        />
                    </div>
                </div>

                {/* Buttons */}


                <div className="row mt-4 sticky-bottom bg-transparent tw:pointer-events-none">

                    <div className="col d-flex justify-content-between p-3">
                        <button className="btn btn-primary w-25 tw:pointer-events-auto"
                            onClick={() => navigate(`/galleries/${galleryId}/map`, { state: { from } })}>Enter Gallery
                        </button>
                        {isAuthenticated && isGalleryOwner &&
                            <>
                                <button
                                    className="btn btn-primary w-25 tw:pointer-events-auto"
                                    onClick={() => navigate(`/galleries/${galleryId}/map/edit`, { state: { from } })}>
                                    Edit Gallery Map
                                </button>
                                <button
                                    className="btn btn-primary w-25 tw:pointer-events-auto"
                                    onClick={() => navigate(`/galleries/${galleryId}/edit`, { state: { from } })}>
                                    Edit Gallery Details
                                </button>
                            </>
                        }
                    </div>
                </div>
            </div>
        </Container>
    );
};

export default GalleryDetailsPage;
