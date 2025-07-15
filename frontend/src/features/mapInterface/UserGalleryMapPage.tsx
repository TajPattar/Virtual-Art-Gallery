import { useParams } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks.js';
import { selectCurrentUserId } from '../auth/authslice';
import { GalleryMapInterface } from "../../components/GalleryMapInterface";
import { useGetGalleryByIdQuery } from '../userGalleries/galleriesAPI';
import Error from '@/components/Error';
import Loading from '@/components/Loading';
import { UserImagesProvider } from '@/context/UserImagesContext';

export const UserGalleryMapPage = () => {
  const currUser = useAppSelector(selectCurrentUserId);
  const { galleryId } = useParams();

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

  return (
    <>
      <UserImagesProvider>
        <GalleryMapInterface currentUser={currUser} isEditing={false} gallery={gallery} />
      </UserImagesProvider>
    </>
  );
};
