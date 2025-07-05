import { type Thumbnail } from "./ImageThumbnail"
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { ProfileTabs } from "@/components/ProfileTabs"
import { useParams, useNavigate } from 'react-router-dom'
import { useState } from "react"
import { selectCurrentUserId, selectCurrentUsername } from "../features/auth/authslice"
import { ConfirmDelete } from "@/components/ConfirmDelete"
import { BasicConfirm } from "@/components/BasicConfirm"
import { ThumbnailList } from "./ThumbnailList"
import { selectUserById } from "../features/users/usersslice"
import { deleteImage } from "../features/userImages/imagesslice"
import { useGetUserDetailsByIdQuery } from "@/features/users/usersApi"
import Loading from "@/components/Loading"
import Error from "@/components/Error"
import { useCreateNewGalleryMutation, useDeleteGalleryMutation } from "@/features/userGalleries/galleriesAPI"
import { useDeleteImageByIdMutation } from "@/features/userImages/imagesApi"


export const SelectableThumbnailList = ({ isGalleryList, thumbnails }: { isGalleryList: boolean, thumbnails: Thumbnail[] }) => {
    const [selecting, setSelecting] = useState(false)
    const [selectedImages, setSelectedImages] = useState<Thumbnail[]>([]);
    const { userId } = useParams()
    const currentUserId = useAppSelector(selectCurrentUserId)
    const isProfileOwner = currentUserId === userId
    const navigate = useNavigate()
    const dispatch = useAppDispatch()

    // TODO: replace later when set up backend
    // note: get 0th, because using shift
    // const galleries = useAppSelector(selectAllGalleries)
    // const id = galleries[0].id + 1

    const [createNewGallery, { isLoading: isCreating }] = useCreateNewGalleryMutation();
    const [deleteGallery, { isLoading: isDeleting }] = useDeleteGalleryMutation();
    const [deleteImage] = useDeleteImageByIdMutation()

    // find user here to check user exists
    if (!userId) return "userId not provided"
    const { data, error, isLoading } = useGetUserDetailsByIdQuery(userId);
    if (isLoading) return <Loading />
    if (error) return <Error error={error} />
    if (!data) return "NULL DATA"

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

    /*  function handleDelete() {
          // should send request to backend to delete + refetch images here 
          cancelSelecting()
          if (!isGalleryList) {
              console.log("deleting images!")
              selectedImages.map(img => {
                  // dispatch(deleteImage(img.id))
              })
          } else {
              console.log("deleting galleries!")
              selectedImages.map(img => {
                  // dispatch(deleteGallery(img.id))
              })
          }
          console.log(selectedImages)
      }*/

    function handleDelete() {
        cancelSelecting();
        if (isGalleryList) {
            if (isProfileOwner) {
                selectedImages.forEach(gallery => {
                    deleteGallery({ galleryId: gallery.id, userId: currentUserId });
                });
            }
        } else {
            // IMAGE API WILL GO HERE !!!!!!!!!!!!!!!!
            // console.log("temporary");
            selectedImages.forEach(img => {
                deleteImage({ imageId: img.id });
            });
        }
    }

    function handleUpload() {
        navigate("/upload")
    }

    /*  function handleNewGallery() {
          let offset = 0
  
          // TODO: use image's native width/height
          const galleryImages = selectedImages.map((img) => {
              offset += 10
              return {
                  id: img.id,
                  rotation: 0,
                  positionX: offset,
                  positionY: 0,
                  width: 10,
                  height: 10
              }
          })
          // dispatch(createGallery({ name: "untitled", image: "/UBCLOGO.jpg", posterId: Number(currentUserId), description: "", images: galleryImages }))
          navigate(`/galleries/${id}/map/edit`)
          // TODO: send new gallery request to backend, should return with a gallery id to navigate to
      }*/


    async function handleNewGallery() {
        if (!isProfileOwner) return;
        let offset = 0;

        const galleryImages = selectedImages.map((img) => {
            offset += 10;
            return {
                imageId: img.id,
                rotation: 0,
                positionX: offset,
                positionY: 0,
                width: 10,
                height: 10
            };
        });

        try {

            const newGallery = await createNewGallery({
                name: "Untitled",
                imageUrl: "/UBCLOGO.jpg",
                posterId: currentUserId,
                description: "",
                images: galleryImages
            }).unwrap();

            navigate(`/galleries/${newGallery._id}/map/edit`);

        } catch (err) {
            console.error('Failed to create the gallery: ', err);
        }
    }

    // ref for selecting: https://codesandbox.io/p/sandbox/react-multiple-select-images-y9vzx1?file=%2Fsrc%2FApp.js%3A25%2C48-25%2C75
    return (
        <>
            <div className="container-fluid" style={{ minHeight: '100vh' }}>
                <ProfileTabs user={data} />
                <ThumbnailList thumbnails={thumbnails} selecting={selecting} handleSelect={handleSelect} isGallery={isGalleryList} />
            </div>
            {isProfileOwner &&
                <div className="sticky-bottom bg-transparent tw:pointer-events-none">
                    {!selecting &&
                        <div className="d-flex justify-content-between p-3">
                            {!isGalleryList &&
                                <>
                                    <button className="btn btn-primary tw:pointer-events-auto" onClick={() => setSelecting(true)}>Select Images</button>
                                    <button className="btn btn-primary tw:pointer-events-auto" onClick={handleUpload}>Upload Images</button>
                                </>
                            }
                            {isGalleryList &&
                                <>
                                    <button className="btn btn-primary tw:pointer-events-auto" onClick={() => setSelecting(true)}>Select Galleries</button>
                                    <BasicConfirm
                                        body={"Make a new empty gallery?"}
                                        title={"Create New Gallery"}
                                        disabled={false}
                                        handleConfirm={handleNewGallery}
                                    />
                                </>
                            }
                        </div>}
                    {selecting &&
                        <div className="d-flex justify-content-between p-4">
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
                                    />
                                </>}
                            <ConfirmDelete numDeleting={selectedImages.length} handleDelete={handleDelete} />
                        </div>}
                </div>
            }
        </>
    )
}