import { type Thumbnail } from "./ImageThumbnail"
import { useAppSelector } from '@/app/hooks'
import { selectAllImages } from "./imagesslice"
import { ProfileTabs } from "@/components/ProfileTabs"
import { useParams, useNavigate } from 'react-router-dom'
import { useState } from "react"
import { selectCurrentUsername } from "../auth/authslice"
import { ThumbnailList } from "./ThumbnailList"

export const AllFavouritesPage = () => {
    const { userId } = useParams()

    // find user here to check user exists
    if (!userId) {
        return (
            <p>User not found</p>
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
            <ProfileTabs userId={userId}/>
            <ThumbnailList thumbnails={thumbnails} selecting={false} handleSelect={()=>{}}/>
        </div>
    )
}