import { useAppSelector } from "@/app/hooks"
import { selectUserImages } from "@/features/userImages/imagesslice"
import { ImageThumbnail, Thumbnail } from "../ImageThumbnail"

export const UploadPane = ({currentUser} : {currentUser:string | null}) => {
    const images = useAppSelector(state => selectUserImages(state, Number(currentUser)))

    const thumbnails: Thumbnail[] = images.map(image => {
        const thumbnail: Thumbnail = {
            id: image._id,
            title: image.title,
            imageUrl: image.imageUrl,
            description: image.description,
            posterId: image.posterId,
            ...(image.tags ? { tags: image.tags } : {})
        }
        return thumbnail
    })

    const renderedImages = thumbnails.map((thumbnail, index) => {
        
        return (
            <div className="col-sm-8" key={`${thumbnail.id}-${index}`}>
                <ImageThumbnail thumbnail={thumbnail} selecting={false} handleSelect={() => {}} isGallery={false}/>
            </div>
        )
    })
    
    return(
        <div className="p-3 row justify-content-center">
            {renderedImages}
        </div>
    )
}