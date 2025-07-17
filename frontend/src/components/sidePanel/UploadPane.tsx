import { isUser } from "@/features/userImages/imagesTypes";
import { ImageThumbnail, Thumbnail } from "../ImageThumbnail"
import { useUserImagesContext } from "@/context/UserImagesContext";
import Loading from "../Loading";
import Error from "../Error";
import { InputGroup } from "react-bootstrap";
import { QueryBar } from "@/features/search/QueryBar";
import { useQueryParams } from "@/hooks/useQueryParams";

export const UploadPane = ({ currentUser }: { currentUser: string | null }) => {
    const { images, isLoading, error, hasNextPage, isFetching, fetchNextPage } = useUserImagesContext()
    const { query } = useQueryParams()

    if (isLoading) return <Loading />
    if (error) return <Error error={error} />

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

    const renderMessage = () => {
        let message
        if (images.length === 0) {
            if (query.trim() !== "") {
                message = "No images match your search."
            } else {
                message = "You don't have any images to add! Why not go upload some?"
            }
            return (
                <div className="p-3 pt-5 text-center h5">
                    {message}
                </div>
            )
        }
    }

    return (
        <div className="col">
            <div className="col col-8 mx-auto mt-3 justify-content-center">
                <InputGroup>
                    <QueryBar placeholder="Search your images" />
                </InputGroup>
            </div>
            {renderMessage()}
            <div className="p-3 row justify-content-center">
                {renderedImages}
            </div>
            <div className="pb-5 pt-2 text-center">
                {/* TODO: make this load automatically when user is at the bottom  */}
                {hasNextPage && <button onClick={async () => await fetchNextPage()}>FETCH</button>}
            </div>
        </div>
    )
}