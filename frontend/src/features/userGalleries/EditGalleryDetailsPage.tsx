import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useAppSelector, useAppDispatch } from '@/app/hooks';
import { selectCurrentUsername } from '@/features/auth/authslice';
// import { selectGalleryById, updateGallery } from '@/features/userGalleries/galleriesSlice';
import UserLabel from '@/components/UserLabel';
import { Container } from 'react-bootstrap';

import { useGetGalleryByIdQuery, useUpdateGalleryDetailsMutation } from './galleriesAPI';

interface GalleryDetails {
    title: string;
    description: string;
    thumbnail: string;
}

const EditGalleryDetailsPage: React.FC = () => {
    const { galleryId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from;
    const currentUser = useAppSelector(selectCurrentUsername);


    const { data: gallery, isLoading } = useGetGalleryByIdQuery(galleryId!, { skip: !galleryId });

    const [updateGallery, { isLoading: isUpdating }] = useUpdateGalleryDetailsMutation();


    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [thumbnail, setThumbnail] = useState('');


    useEffect(() => {
        if (gallery) {
            setTitle(gallery.name);
            setDescription(gallery.description || '');
            setThumbnail(gallery.image || '');
        }
    }, [gallery]);

    if (isLoading) return <p>Loading...</p>;

    if (!gallery || !galleryId) return <h3>Gallery does not exist.</h3>

    const isAuthenticated = currentUser !== null
    // const isGalleryOwner = currentUser === gallery.posterId.toString() // posterId is number, currentUser is string? -> username?
    const isGalleryOwner = currentUser === gallery.posterId;
    if (!isAuthenticated || !isGalleryOwner) return <h3>You do not have permission to edit this gallery.</h3>


    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const imageUrl = URL.createObjectURL(file);
            setThumbnail(imageUrl);
        }
    };

    const handleSave = async () => {

        const changes = {
            name: title,
            description: description,
            image: thumbnail,
        };

        try {

            await updateGallery({ galleryId, changes }).unwrap();
            goBack();
        } catch (err) {
            console.error('Failed to update gallery:', err);

        }
    };

    // made it so cancel button on onclick will call goback so don't need this
   /* const handleCancel = () => {
        goBack()
    };*/

    const goBack = () => {
        navigate(`/galleries/${galleryId}`, { replace: true, state: { from } });
    }


/*    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setGalleryDetails(prev => ({
            ...prev,
            [name]: value
        }));
    };*/

    return (
        <Container>
            <div className="d-flex flex-column vh-100 w-100 p-4" style={{ boxSizing: 'border-box' }}>
                <div className="row" style={{ flex: '1 1 auto', marginBottom: '1rem' }}>
                    {/* Left: Thumbnail */}
                    <div className="col-md-8 d-flex flex-column align-items-center justify-content-start">
                        <label htmlFor="thumbnailInput" className="w-100 h-100 text-center border border-dark p-3 rounded" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column' }}>
                            <img
                                src={thumbnail}
                                alt="Gallery Thumbnail"
                                className="img-fluid"
                                style={{
                                    maxHeight: '80vh',
                                    objectFit: 'cover',
                                    borderRadius: '8px',
                                    flex: '1 1 auto'
                                }}
                            />
                            <p className="text-muted mt-2">Click image to change</p>
                        </label>
                        <input
                            type="file"
                            id="thumbnailInput"
                            style={{ display: 'none' }}
                            accept="image/*"
                            onChange={handleImageChange}
                        />


                    </div>

                    {/* Right: Editable Details */}
                    <div className="col-md-4 d-flex flex-column justify-content-start pt-4">
                        <div className="d-flex align-items-center mb-3">
                            <UserLabel userId={gallery.posterId} />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Title</label>
                            <input
                                type="text"
                                className="form-control"
                                name="title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                            />
                        </div>

                        <div className="mb-4">
                            <label className="form-label">Description</label>
                            <textarea
                                className="form-control"
                                rows={5}
                                name="description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </div>
                        <div className='d-flex justify-content-between'>
                            <div className="">
                                <button className="btn btn-danger ms-2 w-auto" onClick={goBack}>Cancel Changes</button>
                            </div>
                            <div>
                                <button
                                    className="btn btn-success"
                                    onClick={handleSave}
                                >
                                    Save Gallery Details
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Container>
    );
};

export default EditGalleryDetailsPage;