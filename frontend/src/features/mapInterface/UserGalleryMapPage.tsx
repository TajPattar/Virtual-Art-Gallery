import { useParams } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks.js';
import { selectCurrentUserId } from '../auth/authslice';
import { GalleryMapInterface } from "../../components/GalleryMapInterface";
import { useGetGalleryByIdQuery } from '../userGalleries/galleriesAPI';


export const UserGalleryMapPage = () => {
  const currUser = useAppSelector(selectCurrentUserId);
  const { galleryId } = useParams();

  const {
    data: gallery,
    isLoading,
    isError
  } = useGetGalleryByIdQuery(galleryId!, {
    skip: !galleryId,
  });

  if (isLoading) {
    return <p>Loading Gallery Map...</p>;
  }

  if (isError) {
    return <p>Error loading gallery.</p>;
  }

  if (!gallery) {
    return <p>Gallery does not exist.</p>;
  }



  return (
    <>
      <GalleryMapInterface currentUser={currUser} isEditing={false} gallery={gallery} userImages={[]}/>
    </>
  );
};
