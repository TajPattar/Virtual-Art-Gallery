import React, { useState } from 'react';

export const ImageUpload = () => {
    type ImageInfo = {
        imagePreview: string;
        title: string;
        description: string;
        tags: string[];
    };

    const [editing, setEditing] = useState(false);
    const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
    const [imageInfos, setImageInfos] = useState<ImageInfo[]>([]);

    // optional TODO: make editing images on batch upload page and image edit page pull from the same component?
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [tags, setTags] = useState<string[]>([])
    const [newTags, setNewTags] = useState('');

    // Handle image previews when user uploads the files
    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (files) {
            const fileArray = Array.from(files);

            const newImageInfos = fileArray.map((file) => {
                const imagePreview = URL.createObjectURL(file);
                return {
                    imagePreview,
                    title: `Untitled`,
                    description: '',
                    tags: []
                };
            });
            setImageInfos((prevImageInfos) => [...prevImageInfos, ...newImageInfos]);
        }
    };

    // Handle deleting images
    const handleImageDeletion = (indexToDelete: number) => {
        setImageInfos((prevImageInfos) => {
            URL.revokeObjectURL(prevImageInfos[indexToDelete].imagePreview);
            return prevImageInfos.filter((_, index) => index !== indexToDelete);
        });
    };

    // TODO: Handle saving images to backend
    const handleImageSaving = () => {
        // TODO:
    };

    // Handle clicking an image to view it in the modal to make changes
    const handleImageClick = (index: number) => {
        setSelectedImageIndex(index);
        const currentImage = imageInfos[index]
        setTitle(currentImage.title);
        setDescription(currentImage.description)
        setTags(currentImage.tags);
        setNewTags("");
        setEditing(true);
    };

    // handle deleting tags
    const handleRemoveTag = (index: number) => {
        setTags(prevTags => prevTags.filter((_, i) => i !== index));
    };

    // Handle saving local changes of title, description, and tags
    const handleSaveChanges = () => {
        if (selectedImageIndex !== null) {
            const newTagArray = newTags.split(',')
                .map(tag => tag.trim());
            setImageInfos(prevImageInfos =>
                prevImageInfos.map((imageInfo, index) =>
                    index === selectedImageIndex
                        ? {
                            ...imageInfo, title, description,
                            tags: Array.from(new Set([...imageInfo.tags, ...newTagArray]))
                        }
                        : imageInfo
                )
            );
        }
        setEditing(false);
    };

    return (
        <div className="container flex-column min-vh-100">
            <h2>Upload Images</h2>
            <div className="row">
                <div className="form-group">
                    <input type="file" accept="image/*" className="form-control" multiple onChange={handleImageUpload} />
                </div>

                {imageInfos.length > 0 && (
                    <div className="">
                        <h4>Preview</h4>
                        <div className="row">
                            {imageInfos.map((info, index) => (
                                <div key={index} className="col-xs-12 col-sm-6 col-md-4 col-lg-3 mb-4 position-relative">
                                    <img src={info.imagePreview} alt={`Preview ${index}`} className="img-fluid"
                                        style={{ width: '100%', height: 'auto' }} onClick={() => handleImageClick(index)}
                                    />
                                    <button className="btn btn-sm btn-danger position-absolute"
                                        style={{ top: 0, right: 12, borderRadius: '50%' }} onClick={() => handleImageDeletion(index)} >
                                        ×
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="mt-4">
                    <button className="btn btn-primary" onClick={handleImageSaving} disabled={imageInfos.length === 0}>
                        Save Uploaded Images
                    </button>
                </div>
            </div>

            {/* Modal for image info editing */}
            {editing && selectedImageIndex !== null && (
                <div className="modal" style={{ display: 'block' }} onClick={() => setEditing(false)}>
                    <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Edit Image Info </h5>
                            </div>
                            <div className="modal-body">
                                <div className="mb-1">
                                    <img src={imageInfos[selectedImageIndex].imagePreview} alt={`Preview`} className="img-fluid" />
                                </div>

                                <form onSubmit={handleSaveChanges}>
                                    <div className="form-group row">

                                        <label htmlFor="title" className="col-sm-2 col-form-label">Title: </label>
                                        <div className="col-sm-10">
                                            <input id="title" type="text" className="form-control" placeholder="Title"
                                                value={title} onChange={e => setTitle(e.target.value)} />
                                        </div>

                                        <label htmlFor="description" className="col-sm-2 col-form-label">Description: </label>
                                        <div className="col-sm-10">
                                            <textarea id="description" className="form-control" placeholder="Description"
                                                value={description} onChange={e => setDescription(e.target.value)} />
                                        </div>

                                        <label htmlFor="tags" className="col-sm-2 col-form-label">Tags: </label>
                                        <div className="col-sm-10">
                                            <input id="tags" type="text" className="form-control" placeholder="Enter tags (comma separated)"
                                                value={newTags} onChange={e => setNewTags(e.target.value)} />
                                            {tags.length > 0 && (
                                                <ul className="column">
                                                    {tags.map((badge, index) => (
                                                        <li className="d-inline-block me-1">
                                                            <span className="badge bg-dark"> {badge}
                                                                <button className="btn-close btn-close-white ms-2" onClick={() => handleRemoveTag(index)} />
                                                            </span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>
                                    </div>
                                </form>
                            </div>
                            <div className="modal-footer">
                                <button
                                    className="btn btn-secondary" onClick={() => setEditing(false)}> Close
                                </button>
                                <button
                                    className="btn btn-primary" onClick={handleSaveChanges} > Save Changes
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};