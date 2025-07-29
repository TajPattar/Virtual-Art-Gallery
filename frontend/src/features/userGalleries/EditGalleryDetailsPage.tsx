import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useAppSelector, useAppDispatch } from '@/app/hooks';
import { selectCurrentUserId, selectCurrentUsername } from '@/features/auth/authslice';
import UserLabel from '@/components/UserLabel';
import { Container } from 'react-bootstrap';

import { useGetGalleryByIdQuery, useUpdateGalleryDetailsMutation } from './galleriesAPI';

import { User, isUser } from '../userImages/imagesTypes';
import LoadingButton from '@/components/buttons/LoadingButton';
import VisibilityDropdown from '@/components/buttons/VisibilityDropdown';
import { toast } from 'react-toastify';

const EditGalleryDetailsPage: React.FC = () => {
    const { galleryId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from;
    const currentUserId = useAppSelector(selectCurrentUserId);

    const { data: gallery, isLoading } = useGetGalleryByIdQuery(galleryId!, { skip: !galleryId });
    const [updateGallery, { isLoading: isUpdating }] = useUpdateGalleryDetailsMutation();

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [thumbnail, setThumbnail] = useState('');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [visibility, setVisibility] = useState('Public');

    useEffect(() => {
        if (gallery) {
            setTitle(gallery.name);
            setDescription(gallery.description || '');
            setThumbnail(gallery.imageUrl || '');
            setVisibility(gallery.visibility || 'Public');
        }
    }, [gallery]);

    if (isLoading) return <p>Loading...</p>;
    if (!gallery || !galleryId) return <h3>Gallery does not exist.</h3>

    const isAuthenticated = currentUserId !== null
    const posterIdString = isUser(gallery.posterId) ? gallery.posterId._id : gallery.posterId;
    const isGalleryOwner = currentUserId === posterIdString;
    if (!isAuthenticated || !isGalleryOwner) return <h3>You do not have permission to edit this gallery.</h3>

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setThumbnail(URL.createObjectURL(file));
            setSelectedFile(file);
        }
    };

    const handleSave = async () => {
        if (!currentUserId) return;
        const formData = new FormData();
        formData.append('name', title);
        formData.append('description', description);
        formData.append('userId', currentUserId);
        formData.append('visibility', visibility);

        if (selectedFile) {
            formData.append('image', selectedFile);
            formData.append('thumbnail', 'thumbnail');
        }

        try {
            await updateGallery({ galleryId, changes: formData }).unwrap();
            goBack();
        } catch (err) {
            console.error('Failed to update gallery:', err);
            toast("Unable to update gallery details. Please try again later.", { type: "error" });
        }
    };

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
            <div className="d-flex flex-column p-4" style={{ boxSizing: 'border-box' }}>
                <div className="row" style={{ flex: '1 1 auto', marginBottom: '1rem' }}>
                    {/* Left: Thumbnail */}
                    <div className="col-md-8 d-flex align-items-center justify-content-start">
                        <label htmlFor="thumbnailInput" className="border border-dark p-3 w-100 h-100 text-center rounded border border-dark" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', display: 'inline-block' }}>
                            {thumbnail &&
                                <img
                                    src={thumbnail}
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
                            }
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
                            <UserLabel userId={gallery.posterId as User} />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Title</label>
                            <textarea
                                className="form-control"
                                rows={2}
                                name="title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Description</label>
                            <textarea
                                className="form-control"
                                rows={10}
                                name="description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </div>

                        <VisibilityDropdown visibility={visibility}
                            setVisibility={setVisibility}
                            disabled={gallery.images.some(image => image.imageId.visibility === 'Private')} />

                        <div className="mb-2"></div>

                        <div className='d-flex justify-content-between'>
                            <div className="">
                                <button className="btn btn-danger ms-2 w-auto" onClick={goBack}>Cancel Changes</button>
                            </div>
                            <div>
                                <LoadingButton
                                    className="btn btn-success"
                                    onClick={handleSave}
                                    isLoading={isUpdating}
                                >
                                    Save Gallery Details
                                </LoadingButton>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Container>
    );
};

export default EditGalleryDetailsPage;
