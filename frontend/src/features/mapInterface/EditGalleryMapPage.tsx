import { useParams } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks.js';
import { selectCurrentUserId } from '../auth/authslice';
import { GalleryMapInterface } from "../../components/GalleryMapInterface"
import { useGetImagesByUserIdQuery } from '../userImages/imagesApi';
import { useGetGalleryByIdQuery } from '../userGalleries/galleriesAPI';
import Loading from '@/components/Loading';
import Error from '@/components/Error';
import { UserImagesProvider } from '@/context/UserImagesContext';

export const EditGalleryMapPage = () => {
    const currUser = useAppSelector(selectCurrentUserId)
    const { galleryId } = useParams()

    const {
        data: gallery,
        isLoading,
        error
    } = useGetGalleryByIdQuery(galleryId!, {
        skip: !galleryId,
    });

    // const { data:images, error:imageError, isLoading:loading } = useGetImagesByUserIdQuery({userId: currUser!, visibility: gallery?.visibility})
    // if (loading) return <><p>Loading Images...</p></>;
    // if (imageError) return <><p>Error loading Images: {JSON.stringify(error)}</p></>;
    // if (!images) return <><p>Images not found.</p></>;

    if (isLoading) return <Loading />
    if (error) return <Error error={error} />
    if (!gallery) return <p>Gallery does not exist</p>

    return (
        <>
            <UserImagesProvider>
                <GalleryMapInterface currentUser={currUser} isEditing={true} gallery={gallery} />
            </UserImagesProvider>
        </>
    )
}
