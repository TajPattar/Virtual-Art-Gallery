import { type Thumbnail } from "../../components/ImageThumbnail"
import { SelectableThumbnailList } from "../../components/SelectableThumbnailList"
import { useAppSelector } from "@/app/hooks"
import { selectAllGalleries } from "./galleriesSlice"

export const AllGalleriesPage = () => {
    // replace with select galleries of currently viewing user
    const galleries = useAppSelector(selectAllGalleries)
    const thumbnails:Thumbnail[] = galleries.map(gallery => {
        const thumbnail:Thumbnail = {id: gallery.id, title: gallery.name, imageUrl: gallery.image}
        return thumbnail
    })

    return (
        <div>
            <SelectableThumbnailList isGalleryList={true} thumbnails={thumbnails} />
        </div>
    )
}