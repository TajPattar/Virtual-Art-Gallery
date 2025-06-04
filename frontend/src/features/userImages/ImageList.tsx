import { ImageThumbnail } from "./ImageThumbnail"
import { useAppSelector, useAppDispatch } from '@/app/hooks'
import { type Image, selectAllImages } from "./imagesslice"
import { ProfileTabs } from "@/components/ProfileTabs"
import { useParams, useNavigate } from 'react-router-dom'
import { useState } from "react"
import { selectCurrentUsername } from "../auth/authslice"
import { ConfirmDelete } from "@/components/ConfirmDelete"

export const ImageList = () => {
    const [selecting, setSelecting] = useState(false)
    const [selectedImages, setSelectedImages] = useState<Image[]>([]);
    const { userId } = useParams()
    const navigate = useNavigate()
    const currentUser = useAppSelector(selectCurrentUsername)
    const isProfileOwner = currentUser === userId

    function cancelSelecting() {
        setSelecting(false)
        setSelectedImages([])
    }

    const handleSelect = async(img:Image) => {
        if (selecting) {
            const isSelected = selectedImages.find(i => i.id === img.id)
            if (isSelected) {
                let newSelected = selectedImages
                newSelected.splice(selectedImages.findIndex(i => i.id === img.id), 1)
                setSelectedImages([...newSelected])
            } else {
                selectedImages.push(img)
                setSelectedImages([...selectedImages])
            }
        }
    }

    function handleDelete() {
        console.log("deleting images!")
        console.log(selectedImages)
        // should send request to backend to delete + refetch images here 
        cancelSelecting()
    }

    function handleUpload() {
        navigate("/upload")
    }

    function handleNewGallery() {
        console.log("creating new gallery!")
        console.log(selectedImages)
        navigate("editGallery/1")
        // send new gallery request to backend, should return with a gallery id to navigate to
    }

    // find user here to check user exists
    if (!userId) {
        return (
            <p>User not found</p>
        )
    }

    // replace with select images of currently viewing user
    const images = useAppSelector(selectAllImages)

    // col grid layout already handled by bootstrap
    let count = 0
    const renderedImages = images.map(image => {
        return (
            <div className="col-md-3" key={image.id}>
                <ImageThumbnail image={image} selecting={selecting} handleSelect={() => handleSelect(image)}/>
            </div>
        )
    })

    // ref for selecting: https://codesandbox.io/p/sandbox/react-multiple-select-images-y9vzx1?file=%2Fsrc%2FApp.js%3A25%2C48-25%2C75
    return (
        <div>
            <ProfileTabs userId={userId}/>
            <div className="row">
                {renderedImages}
            </div>
            {isProfileOwner &&
            <div className="fixed-bottom bg-body-tertiary">
                {!selecting && 
                <div className="d-flex justify-content-between">
                    <button onClick={() => setSelecting(true)}>Select Images</button>
                    <button onClick={handleUpload}>Upload Images</button>
                </div>}
                {selecting && 
                <div className="d-flex justify-content-between">
                    <button onClick={cancelSelecting}>Cancel</button>
                    <button onClick={handleNewGallery} disabled={selectedImages.length === 0}>Create New Gallery</button>
                    <ConfirmDelete numDeleting={selectedImages.length} handleDelete={handleDelete} />
                </div>}
            </div>
            }
        </div>
    )
}