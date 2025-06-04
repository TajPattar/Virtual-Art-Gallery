import { FC, JSX, useEffect, useState } from "react";
import { images } from "./api/mockdb.json";
import { Image } from "./api/utils";

const EditPersonalGallery: FC = (): JSX.Element => {
  const [imageToEdit, setImageToEdit] = useState<Image>();

  return (
    <div className="row">
      {imageToEdit && (
        <div className="col-4">
          <div className="row">
            <img src={imageToEdit.imageUrl} />
          </div>
          <div className="row mt-3">
            <input type="text" placeholder="Title" />
          </div>
          <div className="row mt-3">
            <textarea placeholder="Description" />
          </div>
          <div>
            {imageToEdit.tags.map((tag) => (
              <div className="card shadow m-3">
                <p>{tag}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className={imageToEdit ? "col-8" : ""}>
        {images.map((img) => {
          // TODO: Instead of randomly generated numbers, there will be an exact position
          const left = Math.random() * 100;
          const right = 100 - left;
          const top = Math.random() * 100;
          const bottom = 100 - top;

          return (
            <div
              style={
                {
                  position: "relative",
                  left: `${left}%`,
                  right: `${right}$`,
                  top: `${top}%`,
                  bottom: `${bottom}%`
                }
              }
              onClick={() => setImageToEdit(img)}
            >
              <img src={img.imageUrl} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EditPersonalGallery;
