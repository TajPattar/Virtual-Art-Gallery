import { useEffect, useState } from "react";

const EditPersonalGallery = () => {
  const [images, setImages] = useState([]);
  const [imageToEdit, setImageToEdit] = useState(null);

  useEffect(() => {
    // TODO: placeholder, will need to properly set it later
    if (images.length > 0) {
      setImageToEdit(images[0]);
    }
  }, []);

  return (
    <>
      <div className="left">
        {imageToEdit && <img src={imageToEdit.imageUrl} />}
        <input type="text" placeholder="Title" />
        <textarea type="text" placeholder="Description" />
      </div>
      {/* Tags go here */}
      <div className="right">
        {/* Gallery goes here */}
      </div>
    </>
  );
};

export default EditPersonalGallery;
