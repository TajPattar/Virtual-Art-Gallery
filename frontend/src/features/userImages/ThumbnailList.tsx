import { ImageThumbnail, type Thumbnail } from "./ImageThumbnail"

export const ThumbnailList = ({thumbnails, selecting, handleSelect}:
    {thumbnails:Thumbnail[], selecting:boolean, handleSelect:(img:Thumbnail)=>void}) => {

    const renderedImages = thumbnails.map(thumbnail => {
        return (
            <div className="col-md-4" key={thumbnail.id}>
                <ImageThumbnail thumbnail={thumbnail} selecting={selecting} handleSelect={() => handleSelect(thumbnail)}/>
            </div>
        )
    })

    return (
        <div className="row">
            {renderedImages}
        </div>
    )
}