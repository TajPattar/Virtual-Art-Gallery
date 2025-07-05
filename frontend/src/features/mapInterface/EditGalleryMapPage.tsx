import { useParams } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks.js';
import { selectCurrentUsername } from '../auth/authslice';
import { GalleryMapInterface } from "../../components/GalleryMapInterface"

import { useGetGalleryByIdQuery } from '../userGalleries/galleriesAPI';
import { useGetImagesByUserIdQuery } from '../userImages/imagesApi';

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

    const { data:images, error, isLoading:loading } = useGetImagesByUserIdQuery(currUser!)
    if (loading) return <><p>Loading Images...</p></>;
    if (error) return <><p>Error loading Images: {JSON.stringify(error)}</p></>;
    if (!images) return <><p>Images not found.</p></>;

    if (isLoading) {
        return <p>Loading Gallery Editor...</p>;
    }


    if (isError) {
        return <p>Error loading gallery for editing.</p>;
    }


    if (!gallery) {
        return(<p>Gallery does not exist</p>)
    }

    return (
        <>
            <GalleryMapInterface currentUser={currUser} isEditing={true} gallery={gallery} userImages={images}/>
        </>
    )
}
