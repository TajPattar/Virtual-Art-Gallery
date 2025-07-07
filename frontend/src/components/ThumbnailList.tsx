import { ImageThumbnail, type Thumbnail } from "./ImageThumbnail"

export const ThumbnailList = ({ thumbnails, selecting, handleSelect, isGallery }:
    { thumbnails: Thumbnail[], selecting: boolean, handleSelect: (img: Thumbnail) => void, isGallery: boolean }) => {

    const renderedImages = thumbnails.map((thumbnail, index) => {
        return (
            <div className="col-sm-8 col-md-4 col-lg-3" key={`${thumbnail.id}-${index}`}>
                <ImageThumbnail
                    thumbnail={thumbnail}
                    selecting={selecting}
                    handleSelect={() => handleSelect(thumbnail)}
                    isGallery={isGallery}
                    isSimpleMode={false}
                />
            </div>
        )
    })

    return (
        <div className="row gy-3">
            {renderedImages}
        </div>
    )
}