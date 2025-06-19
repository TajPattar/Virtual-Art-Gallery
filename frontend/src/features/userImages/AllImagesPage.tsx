import { type Thumbnail } from "../../components/ImageThumbnail"
import { useAppSelector } from '@/app/hooks'
import { selectUserImages } from "./imagesslice"
import { SelectableThumbnailList } from "../../components/SelectableThumbnailList"
import { useParams } from 'react-router-dom'

export const AllImagesPage = () => {
    const { userId } = useParams<{ userId: string }>();
    const images = useAppSelector(state => selectUserImages(state, Number(userId)))
    const thumbnails:Thumbnail[] = images.map(image => {
        const thumbnail:Thumbnail = {
            id: image.id,
            title: image.title,
            imageUrl: image.imageUrl,
            description: image.description,  // Add this
            tags: image.tags                // Add this
        }
        return thumbnail
    })

    return (
        <div>
            <SelectableThumbnailList isGalleryList={false} thumbnails={thumbnails} />
        </div>
    )
}