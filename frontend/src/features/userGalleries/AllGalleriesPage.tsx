import { type Thumbnail } from "../../components/ImageThumbnail"
import { SelectableThumbnailList } from "../../components/SelectableThumbnailList"
import { useAppSelector } from "@/app/hooks"
import { selectUserGalleries } from "./galleriesSlice"
import { useParams } from 'react-router-dom'
import { Container } from "react-bootstrap"

export const AllGalleriesPage = () => {
    const { userId } = useParams<{ userId: string }>();
    const galleries = useAppSelector(state => selectUserGalleries(state, Number(userId)))
    const thumbnails:Thumbnail[] = galleries.map(gallery => {
        const thumbnail:Thumbnail = {id: gallery.id, title: gallery.name, imageUrl: gallery.image,
            description: gallery.description}
        return thumbnail
    })

    return (
        <Container>
            <SelectableThumbnailList isGalleryList={true} thumbnails={thumbnails} />
        </Container>
    )
}