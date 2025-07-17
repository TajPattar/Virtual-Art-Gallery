import { Image, isUser } from "@/features/userImages/imagesTypes";
import { ImageThumbnail, Thumbnail } from "../ImageThumbnail"

export const UploadPane = ({images} : {images: Image[]}) => {
    if (images.length === 0) {
        return(
            <div className="p-3">
                You don't have any images to add! Why not go upload some?
            </div>
        )
    }

    const thumbnails: Thumbnail[] = images.map(image => {
        const thumbnail: Thumbnail = {
            id: image._id,
            title: image.title,
            imageUrl: image.imageUrl,
            description: image.description,
            posterId: isUser(image.posterId) ? image.posterId._id : image.posterId,
            ...(image.tags ? { tags: image.tags } : {}),
            width: image.width,
            height: image.height
        }
        return thumbnail
    })

    const renderedImages = thumbnails.map((thumbnail, index) => {
        
        return (
            <div className="col-sm-8" key={`${thumbnail.id}-${index}`}>
                <ImageThumbnail thumbnail={thumbnail} selecting={false} handleSelect={() => {}} isGallery={false} isSimpleMode={true}/>
            </div>
        )
    })
    
    return(
        <div>
            <div className="p-3">
                <p>Drag and drop images to add them to your gallery!</p>
            </div>
            <div className="p-3 row justify-content-center">
                {renderedImages}
            </div>
        </div>
    )
}