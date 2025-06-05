import { Images } from "@/api/utils";
import { FC, JSX } from "react";

const GalleryMap: FC<Images> = (props): JSX.Element => {
  return (
    <div>
      {props.images.map((image) => {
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
          >
            <img src={image.imageUrl} />
          </div>
        )
      })}
    </div>
  );
};

export default GalleryMap;
