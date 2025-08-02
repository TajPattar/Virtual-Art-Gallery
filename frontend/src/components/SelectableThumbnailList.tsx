import { type Thumbnail } from "./ImageThumbnail"
import { useAppSelector } from '@/app/hooks'
import { useParams, useNavigate } from 'react-router-dom'
import { useState, useRef, useEffect } from "react"
import { selectCurrentUserId } from "../features/auth/authslice"
import { ConfirmDelete } from "@/components/ConfirmDelete"
import { BasicConfirm } from "@/components/BasicConfirm"
import { ThumbnailList } from "./ThumbnailList"
import { useCreateNewGalleryMutation, useDeleteGalleryMutation, useUpdateGalleryDetailsMutation, galleriesApi, useGetGalleryByIdQuery } from "@/features/userGalleries/galleriesAPI"
import { useDeleteImageByIdMutation } from "@/features/userImages/imagesApi"
import { Container, OverlayTrigger, Tooltip } from "react-bootstrap"
import { toast } from "react-toastify"
import { Gallery } from "@/features/userImages/imagesTypes"
import { useAppDispatch } from '@/app/hooks'
import { useGalleryUpload } from "@/hooks/useGalleryUpload"

export const SelectableThumbnailList = ({ isGalleryList, thumbnails }: { isGalleryList: boolean, thumbnails: Thumbnail[] }) => {
    const [selecting, setSelecting] = useState(false)
    const [selectedImages, setSelectedImages] = useState<Thumbnail[]>([]);
    const lastSelectedIndexRef = useRef<number | null>(null);
    const { userId } = useParams()
    const {
        handleNewGallery,
        handleAddImagesToExistingGallery,
        isCreating,
        isAddingImagesToGallery
    } = useGalleryUpload(selectedImages, cancelSelecting);
    
    const currentUserId = useAppSelector(selectCurrentUserId)
    const isProfileOwner = currentUserId === userId
    const navigate = useNavigate()
    const dispatch = useAppDispatch();

    const [deleteGallery, { isLoading: isDeletingGallery }] = useDeleteGalleryMutation();
    const [deleteImage, { isLoading: isDeletingImage }] = useDeleteImageByIdMutation();

    const userHasSelectedPrivateImages = selectedImages.some(image => image.visibility === 'Private');

    // find user here to check user exists
    if (!userId) return "userId not provided"

    function cancelSelecting() {
        setSelecting(false)
        setSelectedImages([])
        lastSelectedIndexRef.current = null;
    }

    // Reset anchor (for mass selecting images using SHIFT key) when thumbnails change (page change)
    useEffect(() => {
        lastSelectedIndexRef.current = null;
        // console.log("page changed. anchor is reset to null")
    }, [thumbnails]);

    // Handle Ctrl/Cmd+A to select/deselect all images
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if ((event.ctrlKey || event.metaKey) && event.key === 'a' && selecting) {
                event.preventDefault();
                
                // Check if all visible thumbnails are already selected; allSelected = allItemsOnCurrentPageAreSelected
                const allSelected = thumbnails.every(thumbnail => 
                    selectedImages.some(selected => selected.id === thumbnail.id)
                );
                
                if (allSelected) {
                    // Deselect all visible thumbnails
                    setSelectedImages(currentSelected =>
                        currentSelected.filter(selected =>
                            !thumbnails.some(thumbnail => thumbnail.id === selected.id)
                        )
                    );
                } else {
                    // Select all visible thumbnails (merge with existing selection)
                    setSelectedImages(currentSelected => {
                        const currentIds = new Set(currentSelected.map(img => img.id));
                        const newThumbnails = thumbnails.filter(thumbnail => !currentIds.has(thumbnail.id));
                        return [...currentSelected, ...newThumbnails];
                    });
                }
                
                lastSelectedIndexRef.current = null;
            }
        };

        if (selecting) {
            document.addEventListener('keydown', handleKeyDown);
        }

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [selecting, thumbnails, selectedImages]);

    const handleSelect = async (img: Thumbnail, event?: React.MouseEvent) => {
        if (!selecting) return;
    
        const currentIndex = thumbnails.findIndex(thumbnail => thumbnail.id === img.id);
        const isShiftPressed = event?.shiftKey;
        const isSelected = selectedImages.some(i => i.id === img.id);
    
        if (isShiftPressed && lastSelectedIndexRef.current !== null && !isSelected) { // If shift is pressed, the most recent click was selecting an image, and you are clicking an image that is not currntly seleted
            // Range selection with shift (only when clicking an unselected item)
            const startIndex = Math.min(lastSelectedIndexRef.current, currentIndex);
            const endIndex = Math.max(lastSelectedIndexRef.current, currentIndex);
            const rangeItems = thumbnails.slice(startIndex, endIndex + 1);
    
            setSelectedImages(currentSelected => {
                let newSelected = [...currentSelected];
                
                // remove all items in range and then add them back in. Ensures that behaviour is consistent regardless of whether items in between were or were not selected.
                const rangeIds = new Set(rangeItems.map(item => item.id));
                newSelected = newSelected.filter(item => !rangeIds.has(item.id));
                newSelected.push(...rangeItems);
                
                return newSelected;
            });
        } else {
            // Single item selection/deselection (includes shift+click on selected items)
            if (isSelected) {
                // Deselect the item
                setSelectedImages(currentSelected =>
                    currentSelected.filter(i => i.id !== img.id)
                );
                // Reset anchor point when deselecting (regardless of shift state)
                lastSelectedIndexRef.current = null;
            } else {
                // Select the item
                setSelectedImages(currentSelected => [...currentSelected, img]);
                // Set anchor point for potential range selection
                lastSelectedIndexRef.current = currentIndex;
            }
        }
    
        // console.log("lastSelectedIndexRef", lastSelectedIndexRef.current);
    };
    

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

    const handleCreatePublicGallery = () => {
        handleNewGallery('Public');
    }

    const handleCreatePrivateGallery = () => {
        handleNewGallery('Private');
    }

    const renderActiveButtons = () => {
        if (!isProfileOwner) return

        return selecting ?
            <div className="d-flex justify-content-between p-3">
                {!isGalleryList ? (
                    <OverlayTrigger
                        placement="top"
                        overlay={<Tooltip>Select multiple images by clicking each one. Select a range of images by clicking the first image and then holding SHIFT and clicking the last image. Press CTRL/CMD+A to select/deselect all items on page.</Tooltip>}
                    >
                        <button className="btn btn-primary tw:pointer-events-auto" onClick={cancelSelecting}>Cancel</button>
                    </OverlayTrigger>
                ) : (
                    <OverlayTrigger
                        placement="top"
                        overlay={<Tooltip>Select multiple galleries by clicking each one. Select a range of galleries by clicking the first gallery and then holding SHIFT and clicking the last gallery. Press CTRL/CMD+A to select/deselect all items on page.</Tooltip>}
                    >
                        <button className="btn btn-primary tw:pointer-events-auto" onClick={cancelSelecting}>Cancel</button>
                    </OverlayTrigger>
                )}
                {!isGalleryList && (
                    <div className="d-flex justify-content-center gap-3">

                        {userHasSelectedPrivateImages ? (
                        <OverlayTrigger
                            placement="top"
                            overlay={
                            <Tooltip>
                                You cannot create a public gallery if you have selected private images.
                            </Tooltip>
                            }
                        >
                            <span className="d-inline-block">
                            <BasicConfirm
                                body={
                                "Make a new public gallery" +
                                (selectedImages.length > 0 ? " with " + selectedImages.length + " images" : "") +
                                "?"
                                }
                                title={"Create New Public Gallery"}
                                disabled={selectedImages.length === 0 || userHasSelectedPrivateImages}
                                handleConfirm={handleCreatePublicGallery}
                                isConfirming={isCreating}
                            />
                            </span>
                        </OverlayTrigger>
                        ) : (
                        <BasicConfirm
                            body={
                            "Make a new public gallery" +
                            (selectedImages.length > 0 ? " with " + selectedImages.length + " images" : "") +
                            "?"
                            }
                            title={"Create New Public Gallery"}
                            disabled={selectedImages.length === 0 || userHasSelectedPrivateImages}
                            handleConfirm={handleCreatePublicGallery}
                            isConfirming={isCreating}
                        />
                        )}
                        
                        <BasicConfirm
                            body={
                            "Make a new private gallery" +
                            (selectedImages.length > 0 ? " with " + selectedImages.length + " images" : "") +
                            "?"
                            }
                            title={"Create New Private Gallery"}
                            disabled={selectedImages.length === 0}
                            handleConfirm={handleCreatePrivateGallery}
                            isConfirming={isCreating}
                        />


                        <OverlayTrigger
                            placement="top"
                            overlay={
                            <Tooltip
                                style={{ 
                                    '--bs-tooltip-max-width': '60%', // Keep the tooltip to two rows, which stops it from interferring with the BasicConfirm pop-up
                                    maxWidth: '100%'
                                } as React.CSSProperties}
                            >
                                Adding a private image to a public gallery makes the gallery private
                            </Tooltip>
                            }
                        >
                            <span className="d-inline-block">
                            <BasicConfirm
                                body={
                                "Add " +
                                (selectedImages.length > 0
                                    ? selectedImages.length + " images to an existing gallery"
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
                            </span>
                        </OverlayTrigger>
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
                        <OverlayTrigger
                            placement="top"
                            overlay={<Tooltip>Select multiple images by clicking each one. Select a range of images by clicking the first image and then holding SHIFT and clicking the last image. Press CTRL/CMD+A to select/deselect all items on page.</Tooltip>}
                        >
                            <button className="btn btn-primary tw:pointer-events-auto" onClick={() => setSelecting(true)}>Select Images</button>
                        </OverlayTrigger>
                        <button className="btn btn-primary tw:pointer-events-auto" onClick={handleUpload}>Upload Images</button>
                    </>
                    :
                    <>
                        <OverlayTrigger
                            placement="top"
                            overlay={<Tooltip>Select multiple galleries by clicking each one. Select a range of galleries by clicking the first gallery and then holding SHIFT and clicking the last gallery. Press CTRL/CMD+A to select/deselect all items on page.</Tooltip>}
                        >
                            <button className="btn btn-primary tw:pointer-events-auto" onClick={() => setSelecting(true)}>Select Galleries</button>
                        </OverlayTrigger>
                        <div className="d-flex gap-3">
                            <BasicConfirm
                                body={"Make a new empty gallery?"}
                                title={"Create New Private Gallery"}
                                disabled={false}
                                handleConfirm={handleCreatePrivateGallery}
                                isConfirming={isCreating}
                            />
                            <BasicConfirm
                                body={"Make a new empty gallery?"}
                                title={"Create New Public Gallery"}
                                disabled={false}
                                handleConfirm={handleCreatePublicGallery}
                                isConfirming={isCreating}
                            />
                        </div>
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
                <ThumbnailList  thumbnails={thumbnails} selecting={selecting} handleSelect={handleSelect} isGallery={isGalleryList} selectedImages={selectedImages}/>
            }
            <div className="fixed-bottom bg-transparent tw:pointer-events-none">
                <Container>
                    {renderActiveButtons()}
                </Container>
            </div>
        </>
    )
}
