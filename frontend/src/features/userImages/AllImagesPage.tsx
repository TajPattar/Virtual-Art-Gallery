import { type Thumbnail } from "../../components/ImageThumbnail"
import { useAppSelector } from '@/app/hooks'
import { selectAllImages } from "./imagesslice"
import { SelectableThumbnailList } from "../../components/SelectableThumbnailList"

export const AllImagesPage = () => {
    // replace with select images of currently viewing user
    const images = useAppSelector(selectAllImages)
    const thumbnails:Thumbnail[] = images.map(image => {
        const thumbnail:Thumbnail = {id: image.id, title: image.title, imageUrl: image.imageUrl}
        return thumbnail
    })

    return (
        <div>
            <SelectableThumbnailList isGalleryList={false} thumbnails={thumbnails} />
        </div>
    )
}