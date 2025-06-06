import { useAppSelector } from '@/app/hooks';
import { selectCurrentUsername } from '@/features/auth/authslice';
import { selectGalleryById } from '@/features/userGalleries/galleriesSlice';
import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';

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

    if (!gallery || !galleryId) return <p>Gallery does not exist.</p>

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
        <div className="d-flex flex-column vh-100 w-100 p-4" style={{ boxSizing: 'border-box' }}>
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
                <div className="col-md-4 d-flex flex-column justify-content-start pt-4">
                    <div className="d-flex align-items-center mb-3">
                        <img
                            src={gallery.image}
                            className="rounded-circle"
                            style={{ width: "150px" }} // can try these other styles from this site as well https://mdbootstrap.com/docs/standard/extended/avatar/
                            alt="Avatar"
                        />
                        <h5 className="m-0 ms-3">{gallery.posterId}</h5>
                    </div>
                    <h2 className="mb-3">{gallery.name}</h2>
                    <p className="text-secondary mb-4">
                        {gallery.description}
                    </p>

                    {/* Likes and Comments Section */}
                    <div className="border-top pt-3 mb-4">
                        <div className="d-flex align-items-center mb-3">
                            <span className="me-2">❤️</span>
                            <span className="fw-bold">{gallery.userLikes.length} Likes</span>
                        </div>

                        <div className="mb-3">
                            <h5>Comments</h5>
                            {gallery.comments.map((comment, index) => (
                                <div key={index} className="border rounded p-2 mb-2">
                                    <div className="d-flex align-items-center mb-1">
                                        <img
                                            // TODO: replace this with search via db
                                            src="/UBCLOGO.jpg"
                                            className="rounded-circle me-2"
                                            style={{ width: "30px" }}
                                            alt="Commenter"
                                        />
                                        {/* TODO: replace by username + image via search in db? */}
                                        <span className="fw-bold">{comment.userId}</span>
                                    </div>
                                    <p className="mb-0">{comment.comment}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="row mt-4 sticky-bottom bg-body-tertiary">

                <div className="col d-flex justify-content-between">
                    <button className="btn btn-primary btn-lg w-25" onClick={() => navigate('/enter-gallery')}>Enter Gallery</button>
                    {isAuthenticated && isGalleryOwner &&
                        <>
                            <button
                                className="btn btn-primary btn-lg w-25"
                                onClick={() => navigate('/edit-gallery')}>
                                Edit Gallery
                            </button>
                            <button
                                className="btn btn-primary btn-lg w-25"
                                onClick={() => navigate('/EditGalleryDetailsPage')}>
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