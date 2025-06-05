import { type Thumbnail } from "./ImageThumbnail"
import { ImageList } from "./ImageList"
import db from '@/api/mockdb2.json'

export const AllGalleriesPage = () => {
    // replace with select galleries of currently viewing user
    const galleries = db.galleries
    const thumbnails:Thumbnail[] = galleries.map(gallery => {
        const thumbnail:Thumbnail = {id: gallery.id, title: gallery.name, imageUrl: gallery.image}
        return thumbnail
    })

    return (
        <div>
            <ImageList isGalleryList={true} thumbnails={thumbnails} />
        </div>
    )
}