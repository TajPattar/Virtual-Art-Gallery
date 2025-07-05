import { useAppDispatch, useAppSelector } from '@/app/hooks';
import BackButton from '@/components/BackButton';
import CommentsList from '@/components/CommentsList';
import LikeButton from '@/components/LikeButton';
import UserLabel from '@/components/UserLabel';
import { selectCurrentUserId, selectCurrentUsername } from '@/features/auth/authslice';
import { Button, Container } from 'react-bootstrap';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { User, isUser } from '../userImages/imagesTypes';

import {
    useGetGalleryByIdQuery,
    useToggleGalleryLikeMutation,
    useAddCommentToGalleryMutation,
    useDeleteGalleryMutation,
} from './galleriesAPI';

import { useEffect } from 'react';
import Error from '@/components/Error';
import Loading from '@/components/Loading';

function GalleryDetailsPage() {
    const navigate = useNavigate();
    const { galleryId } = useParams()
    const currentUserId = useAppSelector(selectCurrentUserId)
    const location = useLocation();
    const from = location.state?.from;

    const {
        data: gallery,
        isLoading,
        isError,
        error
    } = useGetGalleryByIdQuery(galleryId!, {
        skip: !galleryId,
    });

    const [toggleLike] = useToggleGalleryLikeMutation();
    const [addComment] = useAddCommentToGalleryMutation();
    const [deleteGallery, { isLoading: isDeleting }] = useDeleteGalleryMutation();

    if (isLoading) return <Loading />
    if (error) return <Error error={error} />
    if (!gallery) return <p>Gallery does not exist</p>

    const posterIdString = isUser(gallery.posterId) ? gallery.posterId._id : gallery.posterId;
    const isAuthenticated = currentUserId !== null;
    const isGalleryOwner = isAuthenticated && currentUserId === posterIdString;

    //const isGalleryOwner = isAuthenticated && currentUserId === gallery.posterId; // IMPORTANT: inconsistency, see next line
    // uncomment this -> gallery.posterId is a string, but when console logged, it's actually a type User
    // therefore, we should change it to User | string (?) -> TODO
    // console.log("isAuthenticated ", isAuthenticated);
    // console.log("isGalleryOwner ", isGalleryOwner);
    // console.log("currentUserId ", currentUserId);
    // console.log("gallery.posterId ", gallery.posterId);


    const handleDelete = async () => {
        if (!isGalleryOwner || !currentUserId || !galleryId) return;
        try {

            await deleteGallery({ galleryId, userId: currentUserId }).unwrap();
            navigate(`/users/${gallery.posterId}/galleries`); // Navigate away after successful delete
        } catch (err) {
            console.error('Failed to delete the gallery: ', err);

        }
    };

    const handleLike = () => {
        if (!isAuthenticated || !currentUserId || !galleryId) return;

        toggleLike({ galleryId, userId: currentUserId });
    };

    const handleAddComment = (id: string, comment: { userId: string, comment: string }) => {
        if (!isAuthenticated) return;

        addComment({ galleryId: id, comment });
    };


    return (
        <Container>
            <div className="d-flex flex-column p-4" style={{ boxSizing: 'border-box' }}>
                <div className="row" style={{ flex: '1 1 auto', marginBottom: '1rem' }}>
                    {/* Upper Left - Thumbnail */}
                    <div className="col-md-8 d-flex justify-content-center align-items-start">
                        <div className="border border-dark p-3 w-100 h-100 text-center rounded"
                             style={{ display: 'flex', flexDirection: 'column' }}>
                            <img
                                src={gallery.imageUrl}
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
                                <UserLabel userId={posterIdString} />
                            </div>
                            <h2 className="mb-3">{gallery.name}</h2>
                            <p className="text-secondary mb-4 tw:whitespace-pre-wrap">
                                {gallery.description}
                            </p>

                            {/* likes */}
                            <div>
                                <LikeButton
                                    isAuthenticated={isAuthenticated}
                                    currentUser={currentUserId}
                                    isOwner={isGalleryOwner}
                                    entityId={gallery._id}
                                    numberLikes={gallery.userLikes.length}
                                    onLike={handleLike}
                                    hasLiked={() => currentUserId ? gallery.userLikes.includes(currentUserId) : false}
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
                            currentUser={currentUserId}
                            comments={gallery.comments}
                            entityId={gallery._id}
                            onAddComment={handleAddComment}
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
