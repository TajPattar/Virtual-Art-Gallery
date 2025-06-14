import { useAppSelector } from '@/app/hooks.js';
import { selectCurrentUsername } from '../auth/authslice';
import { GalleryMapInterface } from "../../components/GalleryMapInterface"
// import { selectGalleryById } from '../userGalleries/galleriesSlice';
import {selectAllImagesInPlatform} from '@/features/userImages/imagesslice'

export const PlatformGalleryMapPage = () => {
    const currUser = useAppSelector(selectCurrentUsername)

    // fetch the first one for now; set up proper platform gallery later
    // const gallery = useAppSelector(state => selectGalleryById(state, Number(1)))

    const images = useAppSelector(selectAllImagesInPlatform)
    let pos = 0
    const galleryImages = images.map((img) => {
        pos += 10
        return({
            id: img.id,
            rotation: 0,
            positionX: pos,
            positionY: 0,
            width: 10,
            height: 10
        })
    })
    const gallery = {
          id: 0,
          name: "Platform-Wide Gallery",
          image: "",
          posterId: -1,
          description: "",
          comments: [],
          userLikes: [],
          images: galleryImages
    }

    return (
        <>
            <GalleryMapInterface currentUser={currUser} isEditing={false} gallery={gallery}/>
        </>
    )
}