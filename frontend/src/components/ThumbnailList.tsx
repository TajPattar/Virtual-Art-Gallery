import { Container } from "react-bootstrap"
import { ImageThumbnail, type Thumbnail } from "./ImageThumbnail"

export const ThumbnailList = ({ thumbnails, selecting, handleSelect, isGallery }:
    { thumbnails: Thumbnail[], selecting: boolean, handleSelect: (img: Thumbnail) => void, isGallery: boolean }) => {
    return (
        <Container>
            <div className="row gy-3">
                {thumbnails.map((thumbnail) => (
                    <div className="col-6 col-md-4 col-lg-3" key={thumbnail.id}>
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
        </Container>
    )
}