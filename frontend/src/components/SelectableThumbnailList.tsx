import { type Thumbnail } from "./ImageThumbnail"
import { useAppSelector } from '@/app/hooks'
import { useParams, useNavigate } from 'react-router-dom'
import { useState } from "react"
import { selectCurrentUserId } from "../features/auth/authslice"
import { ConfirmDelete } from "@/components/ConfirmDelete"
import { BasicConfirm } from "@/components/BasicConfirm"
import { ThumbnailList } from "./ThumbnailList"
import { useCreateNewGalleryMutation, useDeleteGalleryMutation, useUpdateGalleryDetailsMutation } from "@/features/userGalleries/galleriesAPI"
import { useDeleteImageByIdMutation } from "@/features/userImages/imagesApi"
import { Container } from "react-bootstrap"
import { toast } from "react-toastify"

export const SelectableThumbnailList = ({ isGalleryList, thumbnails }: { isGalleryList: boolean, thumbnails: Thumbnail[] }) => {
    const [selecting, setSelecting] = useState(false)
    const [selectedImages, setSelectedImages] = useState<Thumbnail[]>([]);
    const { userId } = useParams()
    const currentUserId = useAppSelector(selectCurrentUserId)
    const isProfileOwner = currentUserId === userId
    const navigate = useNavigate()

    const [createNewGallery, { isLoading: isCreating }] = useCreateNewGalleryMutation();
    const [deleteGallery, { isLoading: isDeletingGallery }] = useDeleteGalleryMutation();
    const [deleteImage, { isLoading: isDeletingImage }] = useDeleteImageByIdMutation()
    const [addImagesToGallery, {isLoading: isAddingImagesToGallery }] = useUpdateGalleryDetailsMutation();
    const [getGalleryById, {isLoading: isGettingGalleryById }] = useGetGalleryByIdQuery();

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

    async function handleAddImagesToExistingGallery() {
        if (!isProfileOwner) return;
        let offset = 0;
        let prev = 0;
        const oldAndNewImages = // array of images.
        // retrieve images from previous gallery:
        const getGalleryById


        // if any of your previous images already in the gallery or any new images about to be added to the gallery are marked as private, then mark the gallery as private:
        const galleryVisibility = oldAndNewImages.some((img) => img.visibility === "Private") ? "Private" : "Public";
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
            const newGallery = await addImagesToGallery({
                body: oldAndNewImages}).unwrap();
            navigate(`/galleries/${newGallery._id}/map/edit`);
        } catch (err) {
            console.error('Failed to create the gallery: ', err);
            toast("Unable to create gallery. Please try again later.", { type: "error" });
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
