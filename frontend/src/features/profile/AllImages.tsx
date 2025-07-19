import { type Thumbnail } from "../../components/ImageThumbnail"
import { SelectableThumbnailList } from "../../components/SelectableThumbnailList"
import { useParams } from 'react-router-dom'
import { useGetImagesByUserIdQuery } from "../userImages/imagesApi"
import Loading from "@/components/Loading"
import Error from "@/components/Error"
import { isUser } from "../userImages/imagesTypes"

export const AllImages = () => {
    const { userId } = useParams<{ userId: string }>();

    const { data, error, isLoading } = useGetImagesByUserIdQuery({userId: userId!})

    if (isLoading) return <Loading margin_top={0} />
    if (error) return <Error error={error} />
    if (!data) return "NULL DATA"

    const thumbnails: Thumbnail[] = data.map(image => ({
        posterId: isUser(image.posterId) ? image.posterId._id : image.posterId,
        id: image._id,
        title: image.title,
        imageUrl: image.imageUrl,
        description: image.description,
        ...(image.tags ? { tags: image.tags } : {}),
        inPlatformGallery: image.inPlatformGallery,
        visibility: image.visibility,
        width: image.width,
        height: image.height
    }))
    
    return (
        <SelectableThumbnailList isGalleryList={false} thumbnails={thumbnails} />
    )
}