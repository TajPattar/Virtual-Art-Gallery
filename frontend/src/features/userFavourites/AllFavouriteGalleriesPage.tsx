import { type Thumbnail } from "../../components/ImageThumbnail"
import { useAppSelector } from '@/app/hooks'
import { selectAllGalleries } from "../userGalleries/galleriesSlice"
import { ProfileTabs } from "@/components/ProfileTabs"
import { useParams } from 'react-router-dom'
import { ThumbnailList } from "../../components/ThumbnailList"
import { selectUserById } from "../users/usersslice"

export const AllFavouriteGalleriesPage = () => {
    const { userId } = useParams()

    // find user here to check user exists
    const foundUser = useAppSelector(state => selectUserById(state, Number(userId)))
    if (!foundUser || !userId) {
        return (
            <p>User {userId} not found</p>
        )
    }

    // replace with select favourites of currently viewing user
    const gallerys = useAppSelector(selectAllGalleries)
    const thumbnails:Thumbnail[] = gallerys.map(gallery => {
        const thumbnail:Thumbnail = {id: gallery.id, title: gallery.name, imageUrl: gallery.image}
        return thumbnail
    })

    return (
        <div className="container-fluid">
            <ProfileTabs user={foundUser}/>
            <ThumbnailList thumbnails={thumbnails} selecting={false} handleSelect={()=>{}} isGallery={true}/>
        </div>
    )
}