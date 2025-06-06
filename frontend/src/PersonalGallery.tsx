import { FC, JSX, useState } from "react";
import { images } from "./api/mockdb.json";
import GalleryMap from "./components/GalleryMap";
import { useParams } from "react-router-dom";

const PersonalGallery: FC = (): JSX.Element => {
  // const [gallery, setGallery] = useState<Image[]>([]);
  const { userId } = useParams();

  return (
    <>
      <h1>Personal Gallery Map</h1>
      <GalleryMap images={images.filter(image => image.id === parseInt(userId as string))} />
    </>
  );
};

export default PersonalGallery;
