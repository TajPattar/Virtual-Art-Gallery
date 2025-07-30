import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { galleriesApi, useCreateNewGalleryMutation, useLazyGetGalleryByIdQuery, useUpdateGalleryDetailsMutation } from '@/features/userGalleries/galleriesAPI';
import { selectCurrentUserId } from '@/features/auth/authslice';
import { toast } from 'react-toastify';
import { Gallery, GalleryImage } from '@/features/userImages/imagesTypes';
import { Thumbnail } from '@/components/ImageThumbnail';
import { useParams, useNavigate } from 'react-router-dom'

export function useGalleryUpload(selectedImages: Thumbnail[], cancelSelecting: () => void) {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const currentUserId = useAppSelector(selectCurrentUserId);
    const { userId } = useParams()
    const isProfileOwner = currentUserId === userId

    const [createNewGallery, { isLoading: isCreating }] = useCreateNewGalleryMutation();
    const [updateGalleryDetails, { isLoading: isAddingImagesToGallery }] = useUpdateGalleryDetailsMutation();

    const [getGalleryById] = useLazyGetGalleryByIdQuery();  

    const handleNewGallery = async (visibility: string) => {

        if (!isProfileOwner) return;
        let offset = 0;
        let prev = 0;
        const containsAtLeastOnePrivateImage = selectedImages.some((img) => img.visibility === "Private");
        if (containsAtLeastOnePrivateImage) {
            visibility = "Private";
            toast("Your gallery is now private because you have added one or more private images.", { type: "warning" }); // should not happen because SelectableThumbnailList disables the create new public gallery button if a private image has been selected
        }
        const galleryVisibility = visibility;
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

    const checkIfDuplicates = (existingImages: GalleryImage[], selectedImages: Thumbnail[]) => {
        const existingImageIds = new Set(existingImages.map(img => img.imageId._id));
        
        // Filter out images that already exist in the gallery
        let showDuplicateImageWarning = false;
        const filteredSelectedImages = selectedImages.filter(img => {
            if (existingImageIds.has(img.id)) {
                showDuplicateImageWarning = true;
                return false; // Discard this image
            }
            return true; // Keep this image
        });

        if (filteredSelectedImages.length === 0) {
            toast("Images not added because they are already in the gallery. If you wish to add an image to a gallery twice, upload it again to your account.", { type: "error" });
        } else if (showDuplicateImageWarning) {
            toast("Some images not added. You cannot add the same image to a gallery twice, if you want to do this, you will need to first upload the same image your profile again.", { type: "warning" });
        }
        return filteredSelectedImages;
    }

    const handleAddImagesToExistingGallery = async (existingGallery?: Gallery) => {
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

                const filteredSelectedImages = checkIfDuplicates(existingImages, selectedImages);
                // If all images were filtered out (all duplicates), return early
                if (filteredSelectedImages.length === 0) {
                    return;
                }

                let offset = 0;
                let prev = 0;

                if (existingImages.length > 0) { // add new images to the right of the rightmost existing image.
                    const lastImage = existingImages[existingImages.length - 1];
                    offset = lastImage.positionX + lastImage.width / 2;
                    prev = lastImage.width;
                }
        
                const newGalleryImages = filteredSelectedImages.map((img) => { // Use filteredSelectedImages instead of selectedImages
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
                const atLeastOneNewGalleryImageIsPrivate = filteredSelectedImages.some((img) => img.visibility === "Private"); // Use filteredSelectedImages
                let galleryVisibility = "Public";
                if (existingGallery.visibility === "Private") {
                    galleryVisibility = "Private";
                }
                if (atLeastOneNewGalleryImageIsPrivate) {
                    toast("Your gallery is now private because you have added one or more private images.", { type: "warning" });
                    galleryVisibility = "Private";
                }
                const formData = new FormData();
                formData.append('imaging', JSON.stringify(allImages)); //fix: should be imaging and not image.
                formData.append('visibility', galleryVisibility);
                await updateGalleryDetails({
                    galleryId: existingGallery._id,
                    changes: formData
                }).unwrap();
                dispatch(
                    galleriesApi.util.updateQueryData('getGalleryById', existingGallery._id, (draft) => {
                        draft.visibility = galleryVisibility;
                    })
                );
                  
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

    return {
        handleNewGallery,
        handleAddImagesToExistingGallery,
        isCreating,
        isAddingImagesToGallery,
    };

}