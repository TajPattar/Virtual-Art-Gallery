import { useAppSelector } from '@/app/hooks.js';
import { selectCurrentUsername } from '../auth/authslice';
import { GalleryMapInterface } from "../../components/GalleryMapInterface"
import { selectAllImages } from '../userImages/imagesslice';
import { selectGalleryById } from '../userGalleries/galleriesSlice';

export const PlatformGalleryMapPage = () => {
    const currUser = useAppSelector(selectCurrentUsername)

    // fetch the first one for now; set up proper platform gallery later
    const gallery = useAppSelector(state => selectGalleryById(state, Number(1)))
    
    if (!gallery) {
        return(<p>Gallery does not exist</p>)
    }

    // const images = useAppSelector(state => selectAllGalleryImages(state, gallery.id))
    const images = gallery.images

    return (
        <>
            <GalleryMapInterface currentUser={currUser} isEditing={false} gallery={gallery}/>
        </>
    )
}