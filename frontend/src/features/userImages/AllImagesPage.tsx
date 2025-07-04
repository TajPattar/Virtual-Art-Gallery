import { type Thumbnail } from "../../components/ImageThumbnail"
import { useAppSelector } from '@/app/hooks'
import { selectUserImages } from "./imagesslice"
import { SelectableThumbnailList } from "../../components/SelectableThumbnailList"
import { useParams } from 'react-router-dom'
import { Container } from "react-bootstrap"
import { useGetImagesByUserIdQuery } from "./imagesApi"
import Loading from "@/components/Loading"
import Error from "@/components/Error"
import { isUser } from "./imagesTypes"

export const AllImagesPage = () => {
    const { userId } = useParams<{ userId: string }>();
    
    const { data, error, isLoading } = useGetImagesByUserIdQuery(userId!)
    
    if (isLoading) return <Loading />
    if (error) return <Error error={error} />
    if (!data) return "NULL DATA"

    const thumbnails: Thumbnail[] = data.map(image => {
        const thumbnail: Thumbnail = {
            posterId: isUser(image.posterId) ? image.posterId._id : image.posterId,
            id: image._id,
            title: image.title,
            imageUrl: image.imageUrl,
            description: image.description,
            ...(image.tags ? { tags: image.tags } : {}),
            inPlatformGallery: image.inPlatformGallery,
        }
        return thumbnail
    })

    return (
        <Container>
            <SelectableThumbnailList isGalleryList={false} thumbnails={thumbnails} />
        </Container>
    )
}