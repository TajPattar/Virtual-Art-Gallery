import { FC, JSX, useState } from "react";
import { images } from "./api/mockdb.json";
import GalleryMap from "./components/GalleryMap";

const PlatformWideGallery: FC = (): JSX.Element => {
  // const [images, setImages] = useState([]);

  return (
    <>
      <h1>Platform Wide Gallery Map</h1>
      {/* TODO: use redux images */}
      <GalleryMap images={images} />
    </>
  );
};

export default PlatformWideGallery;
