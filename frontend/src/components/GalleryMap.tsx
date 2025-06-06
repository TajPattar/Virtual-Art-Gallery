import { Images } from "@/api/utils";
import { FC, JSX, useRef, useState } from "react";

const GalleryMap: FC<Images> = (props): JSX.Element => {
  const zoomPanel = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number>(100);  // Expressed as a percentage
  const [height, setHeight] = useState<number>(100);  // Expressed as a percentage

  const zoomIn = () => {
    setWidth(width * 1.1);
    setHeight(height * 1.1);
  };

  const zoomOut = () => {
    setWidth(width * 0.9);
    setHeight(height * 0.9);
  }

  return (
    <>
      <h1 style={{ marginTop: 0 }}>Personal Gallery Map</h1>
      <div className="outer-border">
        <div className="zoomable" style={{ width: `${width}%`, height: `${height}%` }}>
          {props.images.map((image) => {
            // TODO: Instead of randomly generated numbers, there will be an exact position
            const left = Math.random() * 100;
            const right = 100 - left;
            const top = Math.random() * 100;
            const bottom = 100 - top;

            return (
              <div
                key={image.id}
                style={
                  {
                    position: "relative",
                    left: `${left}%`,
                    right: `${right}$`,
                    top: `${top}%`,
                    bottom: `${bottom}%`,
                    width: `${width}%`,
                    height: `${height}%`
                  }
                }
              >
                <img className="gallery-image" src={image.imageUrl} />
              </div>
            );
          })}
        </div>
        <div className="zoom-buttons">
          <button className="btn btn-dark" onClick={() => zoomIn()}>+</button>
          <button className="btn btn-dark" onClick={() => zoomOut()}>-</button>
        </div>
      </div>
    </>
  );
};

export default GalleryMap;
