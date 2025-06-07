import { type Thumbnail } from "../../components/ImageThumbnail"
import { useAppSelector } from '@/app/hooks'
import { selectAllImages } from "../userImages/imagesslice"
import { ProfileTabs } from "@/components/ProfileTabs"
import { useParams } from 'react-router-dom'
import { ThumbnailList } from "../../components/ThumbnailList"
import { selectUserById } from "../users/usersslice"

export const AllFavouriteImagesPage = () => {
    const { userId } = useParams()

    // find user here to check user exists
    const foundUser = useAppSelector(state => selectUserById(state, Number(userId)))
    if (!foundUser || !userId) {
        return (
            <p>User {userId} not found</p>
        )
    }

    // replace with select favourites of currently viewing user
    const images = useAppSelector(selectAllImages)
    const thumbnails:Thumbnail[] = images.map(image => {
        const thumbnail:Thumbnail = {id: image.id, title: image.title, imageUrl: image.imageUrl}
        return thumbnail
    })

    return (
        <div className="container-fluid">
            <ProfileTabs user={foundUser}/>
            <ThumbnailList thumbnails={thumbnails} selecting={false} handleSelect={()=>{}} isGallery={false}/>
        </div>
    )
}