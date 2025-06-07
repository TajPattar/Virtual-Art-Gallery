import { FC, JSX, useEffect, useRef, useState } from "react";
import { images } from "./api/mockdb.json";
import { Image } from "./api/utils";
import { useParams } from "react-router-dom";
import { useAppSelector } from "./app/hooks";
import { selectGalleryById } from "./features/userGalleries/galleriesSlice";

const EditPersonalGallery: FC = (): JSX.Element => {
  const { galleryId } = useParams();
  const [imageToEdit, setImageToEdit] = useState<Image>();
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [gallery, setGallery] = useState<Image[]>(images);

  const handleImageClick = (image: Image) => {
    setImageToEdit(image);
    setTitle(image.title);
    setDescription(image.description);
  };

  const handleEditSubmit = () => {
    let imageToEditCopy = structuredClone(imageToEdit);

    if (imageToEditCopy) {
      imageToEditCopy.title = title;
      imageToEditCopy.description = description;
      let galleryCopy = gallery.slice();

      for (let i = 0; i < galleryCopy.length; i++) {
        if (galleryCopy[i].id === imageToEditCopy.id) {
          galleryCopy[i] = structuredClone(imageToEditCopy);
          setGallery(galleryCopy);
          break;
        }
      }

      setImageToEdit(undefined);
    }
  };

  const galleryObj = useAppSelector(state => selectGalleryById(state, Number(galleryId)))
  if (!galleryObj || !galleryId) return <p>Gallery does not exist.</p>

  return (
    <div className="row">
      {imageToEdit && (
        <div key={imageToEdit.id} className="card shadow p-3 col-4">
          <div className="row">
            <img src={imageToEdit.imageUrl} />
          </div>
          <div className="row mt-3">
            <input
              type="text"
              className="form-control"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="row mt-3">
            <textarea
              className="form-control"
              value={description}
              placeholder="Description"
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="row mt-3">
            <button className="btn btn-secondary">Edit tags</button>
            {imageToEdit.tags.map((tag, index) => (
              <div className="card shadow m-1 p-0" key={index}>
                <p>{tag}</p>
              </div>
            ))}
          </div>
          <div className="row mt-3">
            <button className="btn btn-primary mb-2" onClick={handleEditSubmit}>
              Update
            </button>
            <button className="btn btn-secondary" onClick={() => setImageToEdit(undefined)}>
              Cancel
            </button>
          </div>
        </div>
      )}
      <div className={imageToEdit ? "col-8" : ""}>
        {images.filter(img => img.posterId === galleryObj.posterId)
          .map((img, index) => {
            // TODO: Instead of randomly generated numbers, there will be an exact position
            const left = Math.random() * 100;
            const right = 100 - left;
            const top = Math.random() * 100;
            const bottom = 100 - top;

            return (
              <div
                key={index}
                style={
                  {
                    position: "relative",
                    left: `${left}%`,
                    right: `${right}$`,
                    top: `${top}%`,
                    bottom: `${bottom}%`
                  }
                }
                onClick={() => handleImageClick(img)}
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
