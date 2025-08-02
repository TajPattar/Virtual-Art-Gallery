import React, { useEffect, useState, useRef } from 'react';
import { selectCurrentUserId } from "../features/auth/authslice"
import { useAppSelector } from '@/app/hooks'
import { useUploadImageMutation, useLazyGetAllTagsQuery } from '@/features/userImages/imagesApi';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import VisibilityDropdown from '@/components/buttons/VisibilityDropdown';
import { BasicConfirm } from './BasicConfirm';
import { useGenerateImageDataMutation } from '@/features/mapInterface/getPositionsApi';

export const ImageUpload = () => {
    const currentUserId = useAppSelector(selectCurrentUserId)
    const navigate = useNavigate()

    if (!currentUserId) return <h3>You must be logged in to upload images</h3>

    // image data that will be uploaded to the database
    type ImageInfo = {
        imagePreview: string;
        base64: string;
        title: string;
        description: string;
        tags: string[];
        width: number;
        height: number;
        file: File;
    };

    const [uploadImage, { isLoading: isUploading }] = useUploadImageMutation()
    const [generateImageData, { isLoading: processingImageDataGeneration }] = useGenerateImageDataMutation()
    const [getAllTags] = useLazyGetAllTagsQuery();

    const [editing, setEditing] = useState(false);
    const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
    const [imageInfos, setImageInfos] = useState<ImageInfo[]>([]);

    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [tags, setTags] = useState<string[]>([])
    const [additionalTags, setAdditionalTags] = useState('');
    const [visibility, setVisibility] = useState('Public');

    const generateMetadataUsingMLForSingleImageToastRef = useRef<string | number | null>(null);
    const generateMetadataUsingMLForBatchImagesToastRef = useRef<string | number | null>(null);

    // If user navigates away from page while machine learning algorithm is running to generate new image metadata, close the loading toast and show a warning toast
    useEffect(() => {
        return () => {
            if (generateMetadataUsingMLForSingleImageToastRef.current) {
                toast.dismiss(generateMetadataUsingMLForSingleImageToastRef.current);
            }
            if (generateMetadataUsingMLForBatchImagesToastRef.current) {
                toast.dismiss(generateMetadataUsingMLForBatchImagesToastRef.current);
            }
            
            // Show single cancellation message
            if (generateMetadataUsingMLForSingleImageToastRef.current || generateMetadataUsingMLForBatchImagesToastRef.current) {
                toast("Generation cancelled as you exited the page", { type: "warning" });
            }
        };
    }, []);

    // Handle image previews when user uploads the files
    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (files) {
            const fileArray = Array.from(files);

            // Read each image and create a promise
            const newImageInfosPromises = fileArray.map((file) => {
                return new Promise<ImageInfo>((resolve) => {
                    const imagePreview = URL.createObjectURL(file);
                    const image = new Image();
                    image.onload = () => {
                        const reader = new FileReader();
                        const titleFromFilenameWithoutExtensions = file.name.replace(/\.[^/.]+$/, "");
                        reader.onloadend = () => {
                            resolve({
                                imagePreview,
                                base64: reader.result as string,
                                title: titleFromFilenameWithoutExtensions,
                                description: '',
                                tags: [],
                                width: image.width,
                                height: image.height,
                                file: file
                            });
                        };
                        reader.readAsDataURL(file);
                    };
                    image.src = imagePreview;
                });
            });

            // Update Image Data after loading all images
            Promise.all(newImageInfosPromises).then((newImageInfos) => {
                setImageInfos((prevImageInfos) => [...prevImageInfos, ...(newImageInfos as ImageInfo[])]);
            });
        }
    }

    // generate image data
    const handleImageDataGeneration = async () => {
        const id = toast.loading("Generating new image data. This may take a few minutes.");
        generateMetadataUsingMLForSingleImageToastRef.current = id;
        try {
            if (selectedImageIndex != null) {
                const currentImage = imageInfos[selectedImageIndex]
                const allTags = await getAllTags().unwrap()
                const response = await generateImageData({ img: currentImage.base64, tags: allTags }).unwrap();
                setTitle(response.title)
                setDescription(response.description)
                setTags([...new Set([...tags, ...response.tags])]);
                toast.update(id, {
                    render: "Image has been successfully updated with newly generated data. Please save the changes.",
                    type: "success",
                    isLoading: false,
                    autoClose: 5000
                });
            }
            generateMetadataUsingMLForSingleImageToastRef.current = null;
        } catch (err) {
            toast.update(id, {
                render: "Unable to generate new image data. Please try again later.",
                type: "error",
                isLoading: false,
                autoClose: 5000
            });
            generateMetadataUsingMLForSingleImageToastRef.current = null;
        }
    };

    // generate image data for all uploaded images
    const handleBatchImageDataGeneration = async () => {
        const id = toast.loading("Generating new image data for all images. This may take a few minutes.");
        generateMetadataUsingMLForBatchImagesToastRef.current = id;

        try {
            const allTags = await getAllTags().unwrap();
            const updatedImageInfos = await Promise.all(
                imageInfos.map(async (imageInfo) => {
                    const response = await generateImageData({ img: imageInfo.base64, tags: allTags }).unwrap();
                    return {
                        ...imageInfo,
                        title: response.title,
                        description: response.description,
                        tags: [...new Set([...imageInfo.tags, ...response.tags])]
                    };
                })
            );

            setImageInfos(updatedImageInfos);
            toast.update(id, {
                render: "All uploaded images have been successfully updated with newly generated data.",
                type: "success",
                isLoading: false,
                autoClose: 5000
            });
            generateMetadataUsingMLForBatchImagesToastRef.current = null;
        } catch (err) {
            toast.update(id, {
                render: "Unable to generate new image data. Please try again later.",
                type: "error",
                isLoading: false,
                autoClose: 5000
            });
            generateMetadataUsingMLForBatchImagesToastRef.current = null;
        }
    };


    // handle adding tags
    const handleAddTag = (additionalTags: string) => {
        const newTags = additionalTags
            .split(',')
            .map(tag => tag.trim())
            .filter(tag => tag);
        setTags([...new Set([...tags, ...newTags])]);
        setAdditionalTags("");
    }

    // Handle deleting images
    const handleImageDeletion = (indexToDelete: number) => {
        setImageInfos((prevImageInfos) => {
            URL.revokeObjectURL(prevImageInfos[indexToDelete].imagePreview);
            return prevImageInfos.filter((_, index) => index !== indexToDelete);
        });
    };

    const handleImageSaving = async () => {
        // upload all images
        const uploadPromises = imageInfos.map((info) => {
            if (currentUserId) {
                const formData = new FormData();
                formData.append('image', info.file, info.file.name);
                formData.append('posterId', currentUserId);
                formData.append('description', info.description);
                formData.append('title', info.title);
                formData.append('tags', info.tags.join(','));
                formData.append('width', info.width.toString());
                formData.append('height', info.height.toString());
                formData.append('visibility', visibility);
                return uploadImage({ userId: currentUserId, changes: formData }).unwrap();
            }
        });
        try {
            await Promise.all(uploadPromises);
            toast("Images uploaded successfully.", { type: "success" });
            navigate(`/users/${currentUserId}/images`)
        } catch (err) {
            console.error('Failed to upload one or more images:', err);
            toast("Failed to upload one or more images.", { type: "error" });
        }
    };

    // Handle clicking an image to view it in the modal to make changes
    const handleImageClick = (index: number) => {
        setSelectedImageIndex(index);
        const currentImage = imageInfos[index]
        setTitle(currentImage.title);
        setDescription(currentImage.description)
        setTags(currentImage.tags);
        setAdditionalTags("");
        setEditing(true);
    };

    // handle deleting tags
    const handleRemoveTag = (index: number) => {
        setTags(prevTags => prevTags.filter((_, i) => i !== index));
    };

    // Handle saving local changes of title, description, and tags
    const handleSaveChanges = () => {
        if (selectedImageIndex !== null) {
            setImageInfos(prevImageInfos =>
                prevImageInfos.map((imageInfo, index) =>
                    index === selectedImageIndex ? { ...imageInfo, title, description, tags } : imageInfo
                )
            );
        }
        setEditing(false);
    };

    return (
        <div className="container flex-column min-vh-100 mt-4">
            {/* Image Uploading Container */}
            <h2>Upload Images</h2>
            <div className="d-flex justify-content-between align-items-center">
                <VisibilityDropdown visibility={visibility} setVisibility={setVisibility} />
                <BasicConfirm
                    title="Generate New Image Data via ML for All Images"
                    body="Generate new image data for all listed images using ML? WARNING: This will overwrite all of the current image data!"
                    disabled={imageInfos.length === 0}
                    handleConfirm={handleBatchImageDataGeneration}
                    isConfirming={processingImageDataGeneration}
                />
            </div>
            {/* Button to Upload Images */}
            <div className="row">
                <div className="form-group mb-4 mt-3">
                    <input type="file" accept="image/*" className="form-control" multiple onChange={handleImageUpload} />
                </div>

                {/* Display for Currently Uploaded Images */}
                {imageInfos.length > 0 && (
                    <div className="">
                        <div className="row">
                            {imageInfos.map((info, index) => (
                                <div key={index} className="col-xs-12 col-sm-6 col-md-4 col-lg-3 mb-4 position-relative">
                                    <div className="card thumbnailDiv p-0">
                                        <h5 className="card-title">{info.title}</h5>
                                        <img src={info.imagePreview}
                                            className="card-img"
                                            alt={`Preview ${index}`}
                                            style={{ height: '18rem', objectFit: 'cover' }}
                                            onClick={() => handleImageClick(index)}
                                            data-toggle="tooltip"
                                            title="Click to Edit" />
                                        {info.description && (
                                            <p className="card-text text-truncate">{info.description}</p>
                                        )}
                                    </div>
                                    <button className="btn btn-sm btn-danger delete-button"
                                        onClick={() => handleImageDeletion(index)}
                                        disabled={processingImageDataGeneration} >
                                        ×
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="mt-1 mb-5 sticky-bottom pb-3">
                    <BasicConfirm
                        title="Save Uploaded Images"
                        body="Are you sure you want to upload the images to the database?"
                        disabled={imageInfos.length === 0 || processingImageDataGeneration}
                        handleConfirm={handleImageSaving}
                        isConfirming={isUploading}
                    />
                </div>
            </div>

            {/* Modal for Image Info Editing */}
            {editing && selectedImageIndex !== null && (
                <>
                    <div className="modal-backdrop fade show"></div>
                    <div className="modal" style={{ display: 'block' }} onClick={() => setEditing(false)}>
                        <div className="modal-dialog" style={{
                            minWidth: `500px`,
                            maxWidth: `${imageInfos[selectedImageIndex].width}px`
                        }} onClick={(e) => e.stopPropagation()}>
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title">Edit Image Info</h5>
                                </div>
                                <div className="modal-body">
                                    <div
                                        className="border border-dark p-3 w-100 h-100 text-center rounded"
                                        style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            minHeight: '300px',
                                            minWidth: '300px'
                                        }}
                                    >
                                        <img
                                            src={imageInfos[selectedImageIndex].imagePreview}
                                            alt="Preview"
                                            className="img-fluid"
                                        />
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
                                            <label htmlFor="tags" className="col-sm-2 col-form-label">Tags:</label>
                                            <div className="col-sm-8 d-flex">
                                                <input id="tags" type="text" className="form-control" placeholder="Enter tag"
                                                    value={additionalTags} onChange={e => setAdditionalTags(e.target.value)} />
                                                <button type="button" className="btn btn-sm btn-danger" onClick={() => handleAddTag(additionalTags)} > Add </button>
                                            </div>

                                            {tags.length > 0 && (
                                                <ul className="column">
                                                    {tags.map((tag, index) => (
                                                        <li key={index} className="d-inline-block me-1">
                                                            <span className="badge bg-dark"> {tag}
                                                                <button type="button" className="btn-close btn-close-white ms-2" onClick={() => handleRemoveTag(index)} />
                                                            </span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>
                                    </form>
                                </div>
                                <div className="modal-footer d-flex justify-content-between align-items-center">
                                    <BasicConfirm
                                        title="Generate Image Data via ML"
                                        body="Generate new image data for all listed images using ML? WARNING: This will overwrite all of the current image data!"
                                        disabled={false}
                                        handleConfirm={handleImageDataGeneration}
                                        isConfirming={processingImageDataGeneration}
                                    />
                                    <div className="d-flex gap-2">
                                        <button
                                            className="btn btn-secondary" onClick={() => setEditing(false)}> Close
                                        </button>
                                        <button
                                            className="btn btn-primary" onClick={handleSaveChanges}> Save Changes
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};
