import { ImageThumbnail, type Thumbnail } from "./ImageThumbnail"

export const ThumbnailList = ({ thumbnails, selecting, handleSelect, isGallery }:
    { thumbnails: Thumbnail[], selecting: boolean, handleSelect: (img: Thumbnail) => void, isGallery: boolean }) => {
    return (
        <div className="row gy-3">
            {thumbnails.map((thumbnail) => (
                <div className="col-sm-8 col-md-4 col-lg-3" key={thumbnail.id}>
                    <ImageThumbnail
                        thumbnail={thumbnail}
                        selecting={selecting}
                        handleSelect={() => handleSelect(thumbnail)}
                        isGallery={isGallery}
                        isSimpleMode={false}
                    />
                </div>
            ))}
        </div>
    )
}