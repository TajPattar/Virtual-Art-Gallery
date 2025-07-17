import { type Thumbnail } from "../../components/ImageThumbnail"
import { useParams } from 'react-router-dom'
import { ThumbnailList } from "../../components/ThumbnailList"
import Loading from "@/components/Loading"
import Error from "@/components/Error"
import { isUser } from "../userImages/imagesTypes"
import { useGetPlatformGalleryImagesByUserIdQuery } from "../userImages/imagesApi"

export const PlatformGalleryImages = () => {
    // find user here to check user exists
    const { userId } = useParams<{ userId: string }>();
    if (!userId) return "userId not provided"

    const { data, error, isLoading } = useGetPlatformGalleryImagesByUserIdQuery(userId);

    if (isLoading) return <Loading />
    if (error) return <Error error={error} margin_top={0} />
    if (!data) return "NULL DATA"

    const thumbnails: Thumbnail[] = data.map(image => ({
        posterId: isUser(image.posterId) ? image.posterId._id : image.posterId,
        id: image._id,
        title: image.title,
        imageUrl: image.imageUrl,
        description: image.description,
        ...(image.tags ? { tags: image.tags } : {}),
        inPlatformGallery: image.inPlatformGallery,
        width: image.width,
        height: image.height
    }))

    return thumbnails.length === 0 ?
        <div className="text-center mt-4">
            <p className="text-muted">No items to display.</p>
        </div>
        :
        <ThumbnailList thumbnails={thumbnails} selecting={false} handleSelect={() => { }} isGallery={false} />

}