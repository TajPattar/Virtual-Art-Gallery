import { ImageThumbnail, type Thumbnail } from "./ImageThumbnail"

export const ThumbnailList = ({thumbnails, selecting, handleSelect}:
    {thumbnails:Thumbnail[], selecting:boolean, handleSelect:(img:Thumbnail)=>void}) => {

    const renderedImages = thumbnails.map((thumbnail, index) => {
        
        return (
            <div className="col-md-3 gx-3" key={`${thumbnail.id}-${index}`}>
                <ImageThumbnail thumbnail={thumbnail} selecting={selecting} handleSelect={() => handleSelect(thumbnail)}/>
            </div>
        )
    })

    return (
        <div className="row gy-3">
            {renderedImages}
        </div>
    )
}