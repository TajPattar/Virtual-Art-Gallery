import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks.js';
import { selectCurrentUsername } from '../auth/authslice';
import { selectGalleryById } from '../userGalleries/galleriesSlice';
import { GalleryMapInterface } from "../../components/GalleryMapInterface"

export const EditGalleryMapPage = () => {
    const currUser = useAppSelector(selectCurrentUsername)
    const { galleryId } = useParams()
    const gallery = useAppSelector(state => selectGalleryById(state, Number(galleryId)))

    if (!gallery) {
        return(<p>Gallery does not exist</p>)
    }

    return (
        <>
            <GalleryMapInterface currentUser={currUser} isEditing={true} gallery={gallery}/>
        </>
    )
}