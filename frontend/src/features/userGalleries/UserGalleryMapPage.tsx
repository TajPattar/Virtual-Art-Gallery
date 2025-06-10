import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks.js';
import { selectCurrentUsername } from '../auth/authslice';
import { selectGalleryById } from './galleriesSlice';

import { GalleryMapInterface } from "../../components/GalleryMapInterface"

export const UserGalleryMapPage = () => {
    const currUser = useAppSelector(selectCurrentUsername)
    const { galleryId } = useParams()
    const gallery = useAppSelector(state => selectGalleryById(state, Number(galleryId)))

    return (
        <>
            <GalleryMapInterface currentUser={currUser} isEditing={true}/>
        </>
    )
}