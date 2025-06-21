import { type Thumbnail } from "../../components/ImageThumbnail"
import { useAppSelector } from '@/app/hooks'
import { selectUserImages } from "./imagesslice"
import { SelectableThumbnailList } from "../../components/SelectableThumbnailList"
import { useParams } from 'react-router-dom'
import { Container } from "react-bootstrap"

export const AllImagesPage = () => {
    const { userId } = useParams<{ userId: string }>();
    const images = useAppSelector(state => selectUserImages(state, Number(userId)))
    const thumbnails:Thumbnail[] = images.map(image => {
        const thumbnail:Thumbnail = {
            id: image.id,
            title: image.title,
            imageUrl: image.imageUrl,
            description: image.description,
            ...(image.tags ? { tags: image.tags } : {})
        }
        return thumbnail
    })

    return (
        <Container>
            <SelectableThumbnailList isGalleryList={false} thumbnails={thumbnails} />
        </Container>
    )
}