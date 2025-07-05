import { useParams } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks.js';
import { selectCurrentUsername } from '../auth/authslice';
import { selectGalleryById } from '../userGalleries/galleriesSlice';
import { GalleryMapInterface } from "../../components/GalleryMapInterface"

import { useGetGalleryByIdQuery } from '../userGalleries/galleriesAPI';

export const EditGalleryMapPage = () => {
    const currUser = useAppSelector(selectCurrentUsername)
    const { galleryId } = useParams()

    const {
        data: gallery,
        isLoading,
        isError
    } = useGetGalleryByIdQuery(galleryId!, {
        skip: !galleryId,
    });

    if (isLoading) {
        return <p>Loading Gallery Editor...</p>;
    }


    if (isError) {
        return <p>Error loading gallery for editing.</p>;
    }


    if (!gallery) {
        return(<p>Gallery does not exist</p>)
    }

    console.log(gallery)

    return (
        <>
            <GalleryMapInterface currentUser={currUser} isEditing={true} gallery={gallery}/>
        </>
    )
}
