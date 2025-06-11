import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks.js';
import { selectCurrentUsername } from '../auth/authslice';
import { selectAllGalleryImages, selectGalleryById } from '../userGalleries/galleriesSlice';
import { GalleryMapInterface } from "../../components/GalleryMapInterface"

export const EditGalleryMapPage = () => {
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
        <div className="" style={{position:'absolute', top:0, right:0}}>
            <button>Add Images</button>
        </div>
            <GalleryMapInterface currentUser={currUser} isEditing={true} gallery={gallery}/>
        </>
    )
}