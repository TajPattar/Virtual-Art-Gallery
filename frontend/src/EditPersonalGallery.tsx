import { FC, JSX, useEffect, useState } from "react";

const EditPersonalGallery: FC = (): JSX.Element => {
  const [images, setImages] = useState<any[]>([]);  // TODO: correct type
  const [imageToEdit, setImageToEdit] = useState(null);

  useEffect(() => {
    // TODO: placeholder, will need to properly set it later
    if (images.length > 0) {
      setImageToEdit(images[0]);
    }
  }, []);

  return (
    <>
      {imageToEdit && (
        <div className="left">
          {/* <img src={imageToEdit.imageUrl} /> */}
          <input type="text" placeholder="Title" />
          <textarea placeholder="Description" />
        </div>
      )}
      {/* Tags go here */}
      <div className="right">
        {/* Gallery goes here */}
      </div>
    </>
  );
};

export default EditPersonalGallery;
