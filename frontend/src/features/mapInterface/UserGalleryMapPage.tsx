import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks.js';
import { selectCurrentUsername } from '../auth/authslice';
import { selectAllGalleryImages, selectGalleryById } from '../userGalleries/galleriesSlice';
import { GalleryMapInterface } from "../../components/GalleryMapInterface"

export const UserGalleryMapPage = () => {
    const currUser = useAppSelector(selectCurrentUsername)
    const { galleryId } = useParams()
    const gallery = useAppSelector(state => selectGalleryById(state, Number(galleryId)))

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