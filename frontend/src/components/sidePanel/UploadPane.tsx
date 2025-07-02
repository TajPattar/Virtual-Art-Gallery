import { useAppSelector } from "@/app/hooks"
import { selectUserImages } from "@/features/userImages/imagesslice"
import { Thumbnail } from "../ImageThumbnail"
import { ThumbnailList } from "../ThumbnailList"

export const UploadPane = ({currentUser} : {currentUser:string}) => {
    const images = useAppSelector(state => selectUserImages(state, Number(currentUser)))

    const thumbnails: Thumbnail[] = images.map(image => {
        const thumbnail: Thumbnail = {
            id: image.id,
            title: image.title,
            imageUrl: image.imageUrl,
            description: image.description,
            ...(image.tags ? { tags: image.tags } : {})
        }
        return thumbnail
    })
    
    return(
        <div className="p-3 d-flex justify-content-center">
            <ThumbnailList thumbnails={thumbnails} selecting={false} handleSelect={() => {}} isGallery={false} />
        </div>
    )
}