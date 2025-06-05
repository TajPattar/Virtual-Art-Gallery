import { Images } from "@/api/utils";
import { FC, JSX, useRef } from "react";

const GalleryMap: FC<Images> = (props): JSX.Element => {
  const zoomPanel = useRef<HTMLDivElement>(null);

  const zoom = (growWidth: number, growHeight: number) => {
    let width = parseInt((zoomPanel.current as HTMLDivElement).style.width);
    let height = parseInt((zoomPanel.current as HTMLDivElement).style.height);
    width += growWidth;
    height += growHeight;
    (zoomPanel.current as HTMLDivElement).style.width = width.toString();
    (zoomPanel.current as HTMLDivElement).style.height = height.toString();
  };

  return (
    <>
      <h1>Personal Gallery Map</h1>
      <div className="outer-border">
        <div className="zoomable" ref={zoomPanel}>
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
                    bottom: `${bottom}%`
                  }
                }
              >
                <img src={image.imageUrl} />
              </div>
            );
          })}
          <div className="zoom-buttons">
            <button className="btn btn-light" onClick={() => zoom(112, 63)}>+</button>
            <button className="btn btn-light" onClick={() => zoom(-112, -63)}>-</button>
          </div>
        </div>
      </div>
    </>
  );
};

export default GalleryMap;
