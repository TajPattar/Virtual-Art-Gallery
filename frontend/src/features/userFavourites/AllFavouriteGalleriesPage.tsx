import { type Thumbnail } from "../../components/ImageThumbnail"
import { useAppSelector } from '@/app/hooks'
import { selectUserGalleriesLiked } from "../userGalleries/galleriesSlice"
import { ProfileTabs } from "@/components/ProfileTabs"
import { useParams } from 'react-router-dom'
import { ThumbnailList } from "../../components/ThumbnailList"
import { selectUserById } from "../users/usersslice"
import { Container } from "react-bootstrap"

export const AllFavouriteGalleriesPage = () => {
    const { userId } = useParams()

    // find user here to check user exists
    const foundUser = useAppSelector(state => selectUserById(state, Number(userId)))
    if (!foundUser || !userId) {
        return (
            <p>User {userId} not found</p>
        )
    }

    const galleries = useAppSelector(state => selectUserGalleriesLiked(state, Number(userId)))
    const thumbnails: Thumbnail[] = galleries.map(gallery => {
        const thumbnail: Thumbnail = {
            id: gallery.id, title: gallery.name, imageUrl: gallery.image,
            description: gallery.description
        }
        return thumbnail
    })

    return (
        <Container>
            <div className="container-fluid">
                <ProfileTabs user={foundUser} />
                <ThumbnailList thumbnails={thumbnails} selecting={false} handleSelect={() => { }} isGallery={true} />
            </div>
        </Container>
    )
}