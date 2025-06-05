import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';

interface GalleryDetails {
    title: string;
    description: string;
    thumbnail: string;
}

const EditGalleryDetailsPage: React.FC = () => {
    const [galleryDetails, setGalleryDetails] = useState<GalleryDetails>({
        title: 'Change title here',
        description: 'Change description here',
        thumbnail: 'UBCLOGO.jpg' // TODO Whatever the current thubnail is needs to be loaded here
    });

    const navigate = useNavigate();

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const imageUrl = URL.createObjectURL(file);
            setGalleryDetails(prev => ({
                ...prev, // making sure everything else stays untoucched only thumbnail img will change
                thumbnail: imageUrl
            }));
        }
    };

    const handleSave = () => {
        navigate('/IndivdualGalleryPageUserLoggedIn'); //TODO do we want the user to go elsewhere when they confirm the changes? or have a popup asking to confirm?
    };

    const handleCancel = () => {
        navigate('/IndivdualGalleryPageUserLoggedIn'); //TODO do we want to put to have a popup saying confirm cancel changes???
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setGalleryDetails(prev => ({
            ...prev,
            [name]: value
        }));
    };

    return (
        <div className="d-flex flex-column vh-100 w-100 p-4" style={{ boxSizing: 'border-box' }}>
            <div className="row" style={{ flex: '1 1 auto', marginBottom: '1rem' }}>
                {/* Left: Thumbnail */}
                <div className="col-md-8 d-flex flex-column align-items-center justify-content-start">
                    <label htmlFor="thumbnailInput" className="w-100 h-100 text-center border border-dark p-5" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column' }}>
                        <img
                            src={galleryDetails.thumbnail}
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

                    <div className="mt-3">

                        <button className="btn btn-danger ms-2 btn-lg w-auto" onClick={handleCancel}>Cancel Changes</button>
                    </div>
                </div>

                {/* Right: Editable Details */}
                <div className="col-md-4 d-flex flex-column justify-content-start pt-4">
                    <div className="d-flex align-items-center mb-3">
                        <img src="UBCLOGO.jpg" alt="User Avatar" className="rounded-circle" style={{ width: '150px' }} />
                        <h5 className="ms-3 mb-0">Username</h5>
                    </div>


                    <div className="mb-3">
                        <label className="form-label">Title</label>
                        <input
                            type="text"
                            className="form-control"
                            name="title"
                            value={galleryDetails.title}
                            onChange={handleInputChange}
                        />
                    </div>

                    <div className="mb-4">
                        <label className="form-label">Description</label>
                        <textarea
                            className="form-control"
                            rows={5}
                            name="description"
                            value={galleryDetails.description}
                            onChange={handleInputChange}
                        />
                    </div>

                    <button
                        className="btn btn-success btn-lg"
                        onClick={handleSave}
                    >
                        Save Gallery Details
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EditGalleryDetailsPage;