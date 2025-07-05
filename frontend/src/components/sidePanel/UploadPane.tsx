import { isUser } from "@/features/userImages/imagesTypes";
import { ImageThumbnail, Thumbnail } from "../ImageThumbnail"
import { useGetImagesByUserIdQuery } from "@/features/userImages/imagesApi"

export const UploadPane = ({currentUser} : {currentUser:string | null}) => {
    const { data:images, error, isLoading } = useGetImagesByUserIdQuery(currentUser!)
    if (isLoading) return <><p>Loading Images...</p></>;
    if (error) return <><p>Error loading Images: {JSON.stringify(error)}</p></>;
    if (!images) return <><p>Images not found.</p></>;

    const thumbnails: Thumbnail[] = images.map(image => {
        console.log(image)
        const thumbnail: Thumbnail = {
            id: image._id,
            title: image.title,
            imageUrl: image.imageUrl,
            description: image.description,
            posterId: isUser(image.posterId) ? image.posterId._id : image.posterId,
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