import { FC, JSX, useState } from "react";
import { images } from "./api/mockdb.json";
import GalleryMap from "./components/GalleryMap";
import { useParams } from "react-router-dom";
import { useAppSelector } from "./app/hooks";
import { selectGalleryById } from "./features/userGalleries/galleriesSlice";

const PersonalGallery: FC = (): JSX.Element => {
  // const [gallery, setGallery] = useState<Image[]>([]);
  const { galleryId } = useParams();

  const gallery = useAppSelector(state => selectGalleryById(state, Number(galleryId)))

  if (!gallery || !galleryId) return <p>Gallery does not exist.</p>

  return (
    <>
      <h1>Personal Gallery Map</h1>
      {/* TODO: use redux images */}
      <GalleryMap images={images.filter(image => image.posterId === gallery.posterId)} />
    </>
  );
};

export default PersonalGallery;
