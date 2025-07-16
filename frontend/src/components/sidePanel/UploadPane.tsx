import { isUser } from "@/features/userImages/imagesTypes";
import { ImageThumbnail, Thumbnail } from "../ImageThumbnail"
import { useUserImagesContext } from "@/context/UserImagesContext";
import Loading from "../Loading";
import Error from "../Error";

export const UploadPane = ({ currentUser }: { currentUser: string | null }) => {
    const { images, isLoading, error, hasNextPage, isFetching, fetchNextPage } = useUserImagesContext()

    if (isLoading) return <Loading />
    if (error) return <Error error={error} />

    if (images.length === 0) {
        return (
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
            ...(image.tags ? { tags: image.tags } : {})
        }
        return thumbnail
    })

    const renderedImages = thumbnails.map((thumbnail, index) => {
        return (
            <div className="col-8 col-xl-6" key={`${thumbnail.id}-${index}`}>
                <ImageThumbnail thumbnail={thumbnail} selecting={false} handleSelect={() => { }} isGallery={false} isSimpleMode={true} />
            </div>
        )
    })

    return (
        <div className="p-3 row justify-content-center">
            {renderedImages}

            {/* TODO: make this load automatically when user is at the bottom  */}
            {hasNextPage && <button onClick={async () => await fetchNextPage()}>FETCH</button>}
        </div>
    )
}