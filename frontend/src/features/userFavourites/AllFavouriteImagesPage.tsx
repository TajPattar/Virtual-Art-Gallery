import { type Thumbnail } from "../../components/ImageThumbnail"
import { useAppSelector } from '@/app/hooks'
import { selectAllImages, selectUserImagesLiked } from "../userImages/imagesslice"
import { ProfileTabs } from "@/components/ProfileTabs"
import { useParams } from 'react-router-dom'
import { ThumbnailList } from "../../components/ThumbnailList"
import { selectUserById } from "../users/usersslice"
import { Container } from "react-bootstrap"

export const AllFavouriteImagesPage = () => {
    const { userId } = useParams()

    // find user here to check user exists
    const foundUser = useAppSelector(state => selectUserById(state, Number(userId)))
    if (!foundUser || !userId) {
        return (
            <p>User {userId} not found</p>
        )
    }

    const images = useAppSelector(state => selectUserImagesLiked(state, Number(userId)))

    const thumbnails: Thumbnail[] = images.map(image => {
        const thumbnail: Thumbnail = {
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
            <div className="container-fluid">
                <ProfileTabs user={foundUser} />
                <ThumbnailList thumbnails={thumbnails} selecting={false} handleSelect={() => { }} isGallery={false} />
            </div>
        </Container>
    )
}