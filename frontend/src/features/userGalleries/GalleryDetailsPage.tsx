import { useAppSelector } from '@/app/hooks';
import BackButton from '@/components/buttons/BackButton';
import CommentsList from '@/components/CommentsList';
import LikeButton from '@/components/buttons/LikeButton';
import UserLabel from '@/components/UserLabel';
import { selectCurrentUserId } from '@/features/auth/authslice';
import { useLocation, useNavigate, useParams, Link } from 'react-router-dom';
import { Badge, Button, Container, Stack, Card, Accordion } from 'react-bootstrap';
import { User, isUser } from '../userImages/imagesTypes';
import { ConfirmDelete } from '@/components/ConfirmDelete';
import { useToggleImageInPlatformGalleryMutation } from '../userImages/imagesApi';
import { useMemo } from 'react';
import { ThumbnailList } from '@/components/ThumbnailList';

import {
    useGetGalleryByIdQuery,
    useToggleGalleryLikeMutation,
    useAddCommentToGalleryMutation,
    useDeleteGalleryMutation,
    useDeleteCommentMutation,
    useCreateNewGalleryMutation,
} from './galleriesAPI';

import Error from '@/components/Error';
import Loading from '@/components/Loading';
import { TimeWrapper } from '@/components/TimeWrapper';
import { toast } from 'react-toastify';
import { BasicConfirm } from '@/components/BasicConfirm';
import {Thumbnail} from "@/components/ImageThumbnail";
import {toStaticUrl} from "@/api/urls";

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
        //https://medium.com/@liadshiran92/rtk-query-best-practices-e0296d1679e6
        refetchOnMountOrArgChange: true, // needed this for tags to update when clicking into img, changing tags then coming back. performence seems ok
    });

    const [toggleLike, { isLoading: isTogglingLike }] = useToggleGalleryLikeMutation();
    const [addComment, { isLoading: isAddingComment }] = useAddCommentToGalleryMutation();
    const [deleteGallery, { isLoading: isDeleting }] = useDeleteGalleryMutation();
    const [deleteComment, { isLoading: isDeletingComment }] = useDeleteCommentMutation();
    const [createNewGallery, { isLoading: isCreating }] = useCreateNewGalleryMutation();
    const [toggleImageInPlatformGallery, { isLoading: isTogglingStar }] = useToggleImageInPlatformGalleryMutation();

    const { imageCount, uniqueTags } = useMemo(() => {
        if (!gallery?.images) return { imageCount: 0, uniqueTags: [] };
        const allTags = gallery.images.flatMap(img => img.imageId?.tags || []);
        return {
            imageCount: gallery.images.length,
            uniqueTags: [...new Set(allTags)]
        };
    }, [gallery?.images]);

    const imageThumbnails: Thumbnail[] = useMemo(() => {
        if (!gallery?.images) return [];
        return gallery.images.map(imgWrapper => ({
            id: imgWrapper.imageId._id,
            title: imgWrapper.imageId.title,
            imageUrl: toStaticUrl(imgWrapper.imageId.imageUrl),
            posterId: isUser(imgWrapper.imageId.posterId) ? imgWrapper.imageId.posterId._id : imgWrapper.imageId.posterId,
            description: imgWrapper.imageId.description,
            tags: imgWrapper.imageId.tags,
            inPlatformGallery: imgWrapper.imageId.inPlatformGallery
        }));
    }, [gallery?.images]);

    if (isLoading) return <Loading />
    if (error) return <Error error={error} />
    if (!gallery) return <p>Gallery does not exist</p>
    const posterIdString = isUser(gallery.posterId) ? gallery.posterId._id : gallery.posterId;
    const isAuthenticated = currentUserId !== null;
    const isGalleryOwner = isAuthenticated && currentUserId === posterIdString;

    const handleDelete = async () => {
        if (!isGalleryOwner || !currentUserId || !galleryId) return;
        try {
            await deleteGallery({ galleryId, userId: currentUserId }).unwrap();
            navigate(`/users/${posterIdString}/galleries`); // Navigate away after successful delete
        } catch (err) {
            console.error('Failed to delete the gallery: ', err);
            toast("Unable to delete gallery. Please try again later.", { type: "error" });
        }
    };

    const handleLike = () => {
        if (!isAuthenticated || !currentUserId || !galleryId) return;
        toggleLike({ galleryId, userId: currentUserId });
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

    const handleDeleteComment = async (commentId: string) => {
        if (!currentUserId || !galleryId) return;
        try {
            await deleteComment({ galleryId, commentId, userId: currentUserId }).unwrap();
        } catch (err) {
            console.error('Failed to delete the comment: ', err);
            toast("Unable to delete comment. Please try again later.", { type: "error" });
        }
    };

    const handleStarClick = async (thumbnail: Thumbnail) => {
        if (!currentUserId) return;
        try{
            await toggleImageInPlatformGallery({ imageId: thumbnail.id }).unwrap();
        } catch (err) {
            console.error("Failed to toggle image in platform gallery:", err);
            toast("Unable to edit platform gallery permission. Please try again later.", { type: "error" });
        }
    };

    const handleCopyGallery = async () => {
        if (!currentUserId || !galleryId) return;
        let newGallery = { ...gallery };
        newGallery.posterId = currentUserId
        newGallery.name += " (copy)"
        try {
            const copiedGallery = await createNewGallery(newGallery).unwrap();
            navigate(`/galleries/${copiedGallery._id}/map/edit`);
        } catch (err) {
            console.error('Failed to copy the gallery: ', err);
            toast("Unable to copy the gallery. Please try again later.", { type: "error" });
        }
    };

    return (
        <Container>
            <div className="d-flex flex-column p-4" style={{boxSizing: 'border-box'}}>
                <div className="row" style={{flex: '1 1 auto', marginBottom: '1rem'}}>
                    {/* Upper Left - Thumbnail */}
                    <div className="col-md-8 d-flex justify-content-center align-items-start">
                        <div
                            className="border border-dark p-3 w-100 h-100 text-center rounded"
                            style={{display: 'flex', flexDirection: 'column'}}
                        >
                            <Link
                                to={`/galleries/${galleryId}/map`}
                                state={{from}}
                                style={{flex: '1 1 auto'}}
                            >
                                <img
                                    src={gallery.imageUrl}
                                    alt="Gallery Thumbnail"
                                    className="img-fluid gallery-thumbnail clickable"
                                />
                            </Link>
                        </div>
                    </div>

                    {/* Right - User Info */}
                    <div className='col-md-4 d-flex flex-column justify-content-start'>
                        <div>
                            <BackButton/>
                        </div>
                        <div className="d-flex flex-column justify-content-start pt-4">
                            <TimeWrapper date={gallery.createdAt} className="mb-3">
                                <UserLabel userId={gallery.posterId as User}/>
                            </TimeWrapper>
                            {
                                gallery.visibility === "Private" &&
                                <div className="mb-2 ms-1">
                                    <Badge bg="dark">
                                        Private
                                    </Badge>
                                </div>
                            }
                            <h2 className="mb-3 tw:break-words gallery-name">
                                {gallery.name}
                            </h2>
                            <p className="text-secondary mb-4 tw:whitespace-pre-wrap tw:break-words gallery-description">
                                {gallery.description}
                            </p>

                            {/* likes */}
                            <div className="mb-3 d-flex justify-content-between">
                                <LikeButton
                                    isAuthenticated={isAuthenticated}
                                    currentUserId={currentUserId}
                                    isOwner={isGalleryOwner}
                                    entityId={gallery._id}
                                    numberLikes={gallery.userLikes.length}
                                    onLike={handleLike}
                                    hasLiked={() => currentUserId ? gallery.userLikes.includes(currentUserId) : false}
                                    isLoading={isTogglingLike}
                                />

                                {isAuthenticated && isGalleryOwner &&
                                    <ConfirmDelete
                                        numDeleting={-1}
                                        handleDelete={handleDelete}
                                        isDeleting={isDeleting}
                                    />
                                }
                            </div>

                            {/* action buttons */}
                            {/* You can change this later if preferred */}
                            <div className="tw:grid tw:grid-cols-2 tw:gap-2">
                                <button
                                    className="btn btn-primary tw:pointer-events-auto"
                                    onClick={() => navigate(`/galleries/${galleryId}/map`, {state: {from}})}>
                                    View Gallery
                                </button>
                                {isAuthenticated && (
                                    <BasicConfirm
                                        body={"Make a Copy of this Gallery?"}
                                        title={"Copy Gallery"}
                                        disabled={false}
                                        handleConfirm={handleCopyGallery}
                                        isConfirming={isCreating}
                                    />
                                )}
                                {isAuthenticated && isGalleryOwner &&
                                    <>
                                        <button
                                            className="btn btn-primary tw:pointer-events-auto"
                                            onClick={() => navigate(`/galleries/${galleryId}/map/edit`, {state: {from}})}>
                                            Edit Gallery Map
                                        </button>
                                        <button
                                            className="btn btn-primary tw:pointer-events-auto"
                                            onClick={() => navigate(`/galleries/${galleryId}/edit`, {state: {from}})}>
                                            Edit Gallery Details
                                        </button>
                                    </>
                                }
                            </div>
                        </div>
                    </div>

                </div>

                {/* calculated stats (total img + unique tags) and  images. */}
                <div className="row mb-4">
                    <div className="col">
                        <Card>
                            <Card.Header as="h5">Gallery Stats</Card.Header>
                            <Card.Body>
                                <Card.Text>
                                    <strong>Total Images:</strong> {imageCount}
                                </Card.Text>
                                <div>
                                    <strong>Unique Tags:</strong> {uniqueTags.length}
                                    {uniqueTags.length > 0 ? (
                                        <div className="mt-2 d-flex flex-wrap gap-2">
                                            {uniqueTags.map(tag => (
                                                <Link to={`/search?query=${encodeURIComponent(tag)}&category=Tags`} key={tag}>
                                                    <Badge pill bg="dark">{tag}</Badge>
                                                </Link>
                                            ))}
                                        </div>
                                    ) : (
                                        <span className="text-muted ms-2">None</span>
                                    )}
                                </div>
                            </Card.Body>
                        </Card>
                    </div>
                </div>

                {/*<div className="row mb-5">
                    <div className="col">
                        <h3 className="mb-3">Images in this Gallery</h3>
                        {imageThumbnails.length > 0 ? (
                            <ThumbnailList
                                thumbnails={imageThumbnails}
                                selecting={false}
                                handleStarClick={handleStarClick}
                                handleSelect={() => { }}
                                isGallery={false}
                                isTogglingStar={isTogglingStar}
                            />
                        ) : (
                            <p className="text-muted">This gallery has no images yet.</p>
                        )}
                    </div>
                </div>*/}

                <Accordion defaultActiveKey="1" className="mb-5">
                    <Accordion.Item eventKey="0">
                        <Accordion.Header>
                            <h3 className="mb-0">View Images in this Gallery</h3>
                        </Accordion.Header>
                        <Accordion.Body>
                            {imageThumbnails.length > 0 ? (
                                <ThumbnailList
                                    thumbnails={imageThumbnails}
                                    selecting={false}
                                    handleStarClick={handleStarClick}
                                    handleSelect={() => {}}
                                    isGallery={false}
                                    isTogglingStar={isTogglingStar}
                                />
                            ) : (
                                <p className="text-muted">This gallery has no images yet.</p>
                            )}
                        </Accordion.Body>
                    </Accordion.Item>
                </Accordion>


                {/* Comments*/}
                <div className="row">
                    <div className="col">
                        <CommentsList
                            isAuthenticated={isAuthenticated}
                            currentUserId={currentUserId}
                            comments={gallery.comments}
                            entityId={gallery._id}
                            onAddComment={handleAddComment}
                            isAddingComment={isAddingComment}
                            onDeleteComment={handleDeleteComment}
                            isDeletingComment={isDeletingComment}
                        />
                    </div>
                </div>

                {/* Buttons */}


                {/* <div className="row mt-4 sticky-bottom bg-transparent tw:pointer-events-none">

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
                </div> */}
            </div>
        </Container>
    );
};

export default GalleryDetailsPage;