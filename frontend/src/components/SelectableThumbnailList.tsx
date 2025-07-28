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
            // Fetch the full gallery details with images populated using RTK Query
            const fullGalleryResponsePromise = dispatch(
                galleriesApi.endpoints.getGalleryById.initiate(existingGallery._id)
            );
            const unsubscribe = fullGalleryResponsePromise.unsubscribe;
            const fullGalleryResponse = await fullGalleryResponsePromise;
            unsubscribe();
            
            if (!fullGalleryResponse.data) {
                throw new Error("Could not fetch full gallery details");
            }

            if ("data" in fullGalleryResponse && fullGalleryResponse.status === "fulfilled") {
                
                const fullGallery = fullGalleryResponse.data as Gallery;
                const existingImages = fullGallery.images || []; // This gets you GalleryImage[], which is not the same as Image[] (we want GalleryImage[])
                let offset = 0;
                let prev = 0;

                if (existingImages.length > 0) { // add new images to the right of the rightmost existing image.
                    const lastImage = existingImages[existingImages.length - 1];
                    offset = lastImage.positionX + lastImage.width / 2;
                    prev = lastImage.width;
                }
        
                const newGalleryImages = selectedImages.map((img) => { // referenced handleNewGallery function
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
                // const hasPrivateNewImages = newGalleryImages.some((img) => img.visibility === "Private"); // Property 'visibility' does not exist on type 'GalleryImage | { imageId: string; rotation: number; positionX: number; positionY: number; width: number; height: number; }'. Property 'visibility' does not exist on type 'GalleryImage'.ts(2339)
                const atLeastOneNewGalleryImageIsPrivate = selectedImages.some((img) => img.visibility === "Private"); // Property 'visibility' does not exist on type 'GalleryImage'.
                let galleryVisibility = "Public";
                if (existingGallery.visibility === "Private") {
                    galleryVisibility = "Private";
                }
                if (atLeastOneNewGalleryImageIsPrivate) {
                    galleryVisibility = "Private";
                }
                const formData = new FormData();
                formData.append('imaging', JSON.stringify(allImages)); //fix: should be imaging and not image.
                formData.append('visibility', galleryVisibility);
                await updateGalleryDetails({
                    galleryId: existingGallery._id,
                    changes: formData
                }).unwrap();
                toast("Images added to gallery successfully!", { type: "success" });
                cancelSelecting();
                
                navigate(`/galleries/${existingGallery._id}/map/edit`);
            } else {
                console.error('unable to load full gallery response data - ERROR');
                toast("Unable to add images to gallery. Please try again later.", { type: "error" });
            }
        } catch (err) {
            toast("Unable to add images to gallery. Please try again later.", { type: "error" });
        }
    }

    const renderActiveButtons = () => {
        if (!isProfileOwner) return

        return selecting ?
            <div className="d-flex justify-content-between p-3">
                <button className="btn btn-primary tw:pointer-events-auto" onClick={cancelSelecting}>Cancel</button>
                {!isGalleryList && (
                    <div className="d-flex justify-content-center gap-3">
                    <BasicConfirm
                        body={
                        "Make a new gallery" +
                        (selectedImages.length > 0 ? " with " + selectedImages.length + " images" : "") +
                        "?"
                        }
                        title={"Create New Gallery"}
                        disabled={selectedImages.length === 0}
                        handleConfirm={handleNewGallery}
                        isConfirming={isCreating}
                    />

                    <BasicConfirm
                        body={
                        "Add" +
                        (selectedImages.length > 0
                            ? selectedImages.length + " images to an existing gallery?"
                            : "") +
                        "?"
                        }
                        title={"Add to Gallery"}
                        disabled={selectedImages.length === 0}
                        handleConfirm={handleAddImagesToExistingGallery}
                        isConfirming={isAddingImagesToGallery}
                        showGallerySelector={true}
                        userId={currentUserId}
                    />
                    </div>
                )}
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
