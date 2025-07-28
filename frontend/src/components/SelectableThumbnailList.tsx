import { type Thumbnail } from "./ImageThumbnail"
import { useAppSelector } from '@/app/hooks'
import { useParams, useNavigate } from 'react-router-dom'
import { useState } from "react"
import { selectCurrentUserId } from "../features/auth/authslice"
import { ConfirmDelete } from "@/components/ConfirmDelete"
import { BasicConfirm } from "@/components/BasicConfirm"
import { ThumbnailList } from "./ThumbnailList"
import { useCreateNewGalleryMutation, useDeleteGalleryMutation, useUpdateGalleryDetailsMutation, galleriesApi, useGetGalleryByIdQuery } from "@/features/userGalleries/galleriesAPI"
import { useDeleteImageByIdMutation } from "@/features/userImages/imagesApi"
import { Container } from "react-bootstrap"
import { toast } from "react-toastify"
import { Gallery } from "@/features/userImages/imagesTypes"
import { useAppDispatch } from '@/app/hooks'

export const SelectableThumbnailList = ({ isGalleryList, thumbnails }: { isGalleryList: boolean, thumbnails: Thumbnail[] }) => {
    const [selecting, setSelecting] = useState(false)
    const [selectedImages, setSelectedImages] = useState<Thumbnail[]>([]);
    const { userId } = useParams()
    const currentUserId = useAppSelector(selectCurrentUserId)
    const isProfileOwner = currentUserId === userId
    const navigate = useNavigate()
    const dispatch = useAppDispatch();

    const [createNewGallery, { isLoading: isCreating }] = useCreateNewGalleryMutation();
    const [deleteGallery, { isLoading: isDeletingGallery }] = useDeleteGalleryMutation();
    const [deleteImage, { isLoading: isDeletingImage }] = useDeleteImageByIdMutation()
    const [updateGalleryDetails, {isLoading: isAddingImagesToGallery }] = useUpdateGalleryDetailsMutation();

    // find user here to check user exists
    if (!userId) return "userId not provided"

    function cancelSelecting() {
        setSelecting(false)
        setSelectedImages([])
    }

    const handleSelect = async (img: Thumbnail) => {
        if (selecting) {
            const isSelected = selectedImages.find(i => i.id === img.id)
            if (isSelected) {
                setSelectedImages(currentSelected => currentSelected.filter(i => i.id !== img.id));
            } else {
                setSelectedImages(currentSelected => [...currentSelected, img]);
            }
        }
    }

    async function handleDelete() {
        if (!isProfileOwner) return
        try {
            if (isGalleryList) {
                await Promise.all(
                    selectedImages.map(gallery => {
                        return deleteGallery({ galleryId: gallery.id, userId: currentUserId }).unwrap()
                    })
                )
            } else {
                await Promise.all(
                    selectedImages.map(image => {
                        return deleteImage({ imageId: image.id }).unwrap()
                    })
                )
            }
            cancelSelecting();
        } catch (err) {
            console.error(err);
            toast("Unable to delete. Please try again later.", { type: "error" });
        }
    }

    function handleUpload() {
        navigate("/upload")
    }

    async function handleNewGallery() {
        if (!isProfileOwner) return;
        let offset = 0;
        let prev = 0;
        const galleryVisibility = selectedImages.some((img) => img.visibility === "Private") ? "Private" : "Public";
        const galleryImages = selectedImages.map((img) => {
            const newHeight = img.width / img.height * 10
            offset += prev / 2 + newHeight / 2;
            prev = img.width / img.height * 10
            return {
                imageId: img.id,
                rotation: 0,
                positionX: offset,
                positionY: 0,
                width: newHeight,
                height: 10
            };
        });

        try {
            const newGallery = await createNewGallery({
                name: "Untitled",
                imageUrl: "/UBCLOGO.jpg",
                posterId: currentUserId,
                description: "",
                visibility: galleryVisibility,
                images: galleryImages // TODO: inconsistency - createNewGallery uses imageTypes.Gallery[], but set galleryImages above uses utils.Gallery[]
            }).unwrap();

            navigate(`/galleries/${newGallery._id}/map/edit`);
        } catch (err) {
            console.error('Failed to create the gallery: ', err);
            toast("Unable to create gallery. Please try again later.", { type: "error" });
        }
    }

    async function handleAddImagesToExistingGallery(existingGallery?: Gallery) { // does the patch endpoint expect GalleryImage[] or Image[]?
        if (!isProfileOwner || !existingGallery) return;
        
        try {

            console.log("=== FETCHING FULL GALLERY DETAILS ===");
            console.log("Basic gallery info:", existingGallery);
            
            // Fetch the full gallery details with images populated using RTK Query
            const fullGalleryResponse = await dispatch(
                galleriesApi.endpoints.getGalleryById.initiate(existingGallery._id)
            );
            
            if (!fullGalleryResponse.data) {
                throw new Error("Could not fetch full gallery details");
            }

            if ("data" in fullGalleryResponse && fullGalleryResponse.status === "fulfilled") {
                
                const fullGallery = fullGalleryResponse.data as Gallery;
                console.log("Full gallery with images:", fullGallery);
                console.log("Full gallery images count:", fullGallery.images?.length || 0);
                console.log("=====================================");
                const existingImages = fullGallery.images || []; // This gets you GalleryImage[], which is not the same as Image[]
                let offset = 0;
                let prev = 0;

                if (existingImages.length > 0) {
                    const lastImage = existingImages[existingImages.length - 1];
                    offset = lastImage.positionX + lastImage.width / 2;
                    prev = lastImage.width;
                }
        
                // // Normalize existing images to ensure consistent structure
                // const normalizedExistingImages = existingImages.map(img => ({
                //     ...img,
                //     imageId: typeof img.imageId === 'object' ? img.imageId._id || img.imageId.id : img.imageId
                // }));
        
                const newGalleryImages = selectedImages.map((img) => {
                    const newHeight = img.width / img.height * 10
                    offset += prev / 2 + newHeight / 2;
                    prev = newHeight;
                    return {
                        imageId: img.id,
                        rotation: 0,
                        positionX: offset,
                        positionY: 0,
                        width: newHeight,
                        height: 10
                    };
                });
        
                const allImages = [...existingImages, ...newGalleryImages];

                console.log("=== ALL IMAGES DEBUG ===");
    console.log("Total images count:", allImages.length);
    console.log("Existing images count:", existingImages.length);
    console.log("New images count:", newGalleryImages.length);

    // Log each image separately
    allImages.forEach((img, index) => {
        console.log(`Image ${index}:`, img);
        // Also log the structure to see if imageId is populated or not
        if (typeof img.imageId === 'object') {
            console.log(`  - imageId is object:`, img.imageId);
        } else {
            console.log(`  - imageId is string:`, img.imageId);
        }
    });
                
                // const hasPrivateNewImages = newGalleryImages.some((img) => img.visibility === "Private"); // Property 'visibility' does not exist on type 'GalleryImage | { imageId: string; rotation: number; positionX: number; positionY: number; width: number; height: number; }'. Property 'visibility' does not exist on type 'GalleryImage'.ts(2339)
                
                const atLeastOneNewGalleryImageIsPrivate = selectedImages.some((img) => img.visibility === "Private"); // Property 'visibility' does not exist on type 'GalleryImage'.
                let galleryVisibility = "public";
                if (existingGallery.visibility === "private") {
                    galleryVisibility = "private";
                }
                if (atLeastOneNewGalleryImageIsPrivate) {
                    galleryVisibility = "private";
                }
                
        
                // const updateData = {
                //     images: allImages,
                //     visibility: galleryVisibility
                // };

                const formData = new FormData();
                formData.append('imaging', JSON.stringify(allImages)); //fix: should be imaging and not image.
                formData.append('visibility', galleryVisibility);
        
                // Debug logging
                console.log('DEBUG INFO');
                console.log('Gallery ID:', existingGallery._id);
                console.log('Existing images count:', existingImages.length);
                console.log('New images count:', newGalleryImages.length);
                console.log('Total images count:', allImages.length);
                console.log('Gallery visibility:', galleryVisibility);
                console.log('Update data:', formData);
                console.log('==================');
        
                // await updateGalleryDetails({
                //     galleryId: existingGallery._id,
                //     changes: updateData  // send as regular object instead of FormData
                // }).unwrap();



                await updateGalleryDetails({
                    galleryId: existingGallery._id,
                    changes: formData
                }).unwrap();

        
                toast("Images added to gallery successfully!", { type: "success" });
                cancelSelecting();
                navigate(`/galleries/${existingGallery._id}/map/edit`);
            } else {
                console.error('error');
            }
        } catch (err) {
            console.error('ERROR DETAILS');
            console.error('Full error object:', err);
            console.error('Error status:', err?.status);
            console.error('Error data:', err?.data);
            console.error('Error message:', err?.data?.message || err?.message);
            console.error('Selected gallery:', existingGallery);
            console.error('Selected images:', selectedImages);
            console.error('=====================');
            toast("Unable to add images to gallery. Please try again later.", { type: "error" });
        }
    }

    const renderActiveButtons = () => {
        if (!isProfileOwner) return

        return selecting ?
            <div className="d-flex justify-content-between p-3">
                <button className="btn btn-primary tw:pointer-events-auto" onClick={cancelSelecting}>Cancel</button>
                {!isGalleryList &&
                    <>
                        <BasicConfirm
                            body={"Make a new gallery" +
                                (selectedImages.length > 0 ? (" with " + selectedImages.length + " images")
                                    : "") + "?"}
                            title={"Create New Gallery"}
                            disabled={selectedImages.length === 0}
                            handleConfirm={handleNewGallery}
                            isConfirming={isCreating}
                        />
                    </>
                }
                {!isGalleryList &&
                    <>
                        <BasicConfirm
                            body={"Add" +
                                (selectedImages.length > 0 ? (selectedImages.length + " images to an existing gallery?")
                                    : "") + "?"}
                            title={"Add to Gallery"}
                            disabled={selectedImages.length === 0}
                            handleConfirm={handleAddImagesToExistingGallery}
                            isConfirming={isAddingImagesToGallery}
                            showGallerySelector={true}
                            userId={currentUserId}
                        />
                    </>
                }
                <ConfirmDelete
                    numDeleting={selectedImages.length}
                    handleDelete={handleDelete}
                    isDeleting={isDeletingGallery || isDeletingImage}
                />
            </div>
            :
            <div className="d-flex justify-content-between p-3">
                {!isGalleryList ?
                    <>
                        <button className="btn btn-primary tw:pointer-events-auto" onClick={() => setSelecting(true)}>Select Images</button>
                        <button className="btn btn-primary tw:pointer-events-auto" onClick={handleUpload}>Upload Images</button>
                    </>
                    :
                    <>
                        <button className="btn btn-primary tw:pointer-events-auto" onClick={() => setSelecting(true)}>Select Galleries</button>
                        <BasicConfirm
                            body={"Make a new empty gallery?"}
                            title={"Create New Gallery"}
                            disabled={false}
                            handleConfirm={handleNewGallery}
                            isConfirming={isCreating}
                        />
                    </>
                }
            </div>
    }

    // ref for selecting: https://codesandbox.io/p/sandbox/react-multiple-select-images-y9vzx1?file=%2Fsrc%2FApp.js%3A25%2C48-25%2C75
    return (
        <>
            {thumbnails.length === 0 ?
                <div className="text-center mt-4">
                    <p className="text-muted">No items to display.</p>
                </div>
                :
                <ThumbnailList thumbnails={thumbnails} selecting={selecting} handleSelect={handleSelect} isGallery={isGalleryList} />
            }
            <div className="fixed-bottom bg-transparent tw:pointer-events-none">
                <Container>
                    {renderActiveButtons()}
                </Container>
            </div>
        </>
    )
}
