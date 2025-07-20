import { Images } from "@/features/userImages/imagesTypes";
import { FC, JSX, MouseEventHandler, RefObject, useRef, useState } from "react";

// To make the map draggable, I followed Stack Overflow user codewithfeeling's answer here:
// https://stackoverflow.com/questions/20926551/recommended-way-of-making-react-component-div-draggable
const GalleryMap: FC<Images> = (props): JSX.Element => {
  const [width, setWidth] = useState<number>(100);  // Expressed as a percentage
  const [height, setHeight] = useState<number>(100);  // Expressed as a percentage
  const [mousePressed, setMousePressed] = useState<boolean>(false);
  const [xPos, setXPos] = useState<number>(0);
  const [yPos, setYPos] = useState<number>(0);
  const mapPanel = useRef<HTMLDivElement>(undefined);

  const zoomIn = () => {
    setWidth(width * 1.1);
    setHeight(height * 1.1);
  };

  const zoomOut = () => {
    setWidth(width * 0.9);
    setHeight(height * 0.9);
  };

  const handleMouseMove: MouseEventHandler<HTMLDivElement> = (event) => {
    if (mousePressed) {
      setXPos(xPos + event.movementX);
      setYPos(yPos + event.movementY);
    }
  };

  return (
    <>
      <div className="outer-border">
        <div
          ref={mapPanel as RefObject<HTMLDivElement>}
          className="zoomable"
          onMouseDown={() => setMousePressed(true)}
          onMouseUp={() => setMousePressed(false)}
          onMouseMove={handleMouseMove}
          style={{ width: `${width}%`, height: `${height}%`, transform: `translate(${xPos}px, ${yPos}px)` }}
        >
          {props.images.map((image) => {
            // TODO: Instead of randomly generated numbers, there will be an exact position
            const left = Math.random() * 100;
            const right = 100 - left;
            const top = Math.random() * 100;
            const bottom = 100 - top;

            return (
              <div
                key={image._id}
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
