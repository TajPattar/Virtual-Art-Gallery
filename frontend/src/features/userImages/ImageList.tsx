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
            // console.log(selectedImages.length)
        }
    }

    function handleDelete() {
        console.log("deleting images!")
    }

    function handleUpload() {
        navigate("/upload")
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
    const renderedImages = images.map(image => (
        <div className="col-md-4" key={image.id}>
            <ImageThumbnail image={image} selecting={selecting} handleSelect={() => handleSelect(image)}/>
        </div>
    ))

    // ref for selecting: https://codesandbox.io/p/sandbox/react-multiple-select-images-y9vzx1?file=%2Fsrc%2FApp.js%3A25%2C48-25%2C75
    // Todo:
    // - preset gallery with ML then send to edit gallery page upon clicking create gallery
    // - delete popup on clicking delete
    return (
        <div>
            <ProfileTabs userId={userId}/>
            <div className="row">
                {renderedImages}
            </div>
            {isProfileOwner &&
            <div>
                {!selecting && 
                <div>
                    <button onClick={() => setSelecting(true)}>Select Images</button>
                    <button onClick={handleUpload}>Upload Images</button>
                </div>}
                {selecting && 
                <div>
                    <button onClick={cancelSelecting}>Cancel</button>
                    <button onClick={() => setSelecting(false)}>Create New Gallery</button>
                    <ConfirmDelete disabled={selectedImages.length <= 0} deletingItems={selectedImages.length + " images"} handleDelete={handleDelete} />
                </div>}
            </div>
            }
        </div>
    )
}