import { useParams } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks.js';
import { selectCurrentUserId } from '../auth/authslice';
import { GalleryMapInterface } from "../../components/GalleryMapInterface"
import { useGetGalleryByIdQuery } from '../userGalleries/galleriesAPI';
import Loading from '@/components/Loading';
import Error from '@/components/Error';
import { UserImagesProvider } from '@/context/UserImagesContext';
import { isUser } from '../userImages/imagesTypes';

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

    if (isLoading) return <Loading />
    if (error) return <Error error={error} />
    if (!gallery) return <p>Gallery does not exist</p>
    
    const posterId = isUser(gallery.posterId) ? gallery.posterId._id : gallery.posterId;
    const isGalleryOwner = currUser === posterId;
    if (!isGalleryOwner) return <h3>You do not have permission to edit this gallery.</h3>

    return (
        <>
            <UserImagesProvider visibility={gallery?.visibility}>
                <GalleryMapInterface currentUser={currUser} isEditing={true} gallery={gallery} />
            </UserImagesProvider>
        </>
    )
}
