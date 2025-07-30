import { Container } from "react-bootstrap"
import { ImageThumbnail, type Thumbnail } from "./ImageThumbnail"

export const ThumbnailList = ({ 
    thumbnails, 
    selecting, 
    handleSelect, 
    isGallery, 
    selectedImages = [] 
}: {
    thumbnails: Thumbnail[], 
    selecting: boolean, 
    handleSelect: (img: Thumbnail, event?: React.MouseEvent) => void, 
    isGallery: boolean,
    selectedImages?: Thumbnail[]
}) => {
    return (
        <Container>
            <div className="row gy-3">
                {thumbnails.map((thumbnail) => {
                    const isSelected = selectedImages.some(selected => selected.id === thumbnail.id);
                    
                    return (
                        <div className="col-6 col-md-4 col-lg-3" key={thumbnail.id}>
                            <div onClick={(event) => handleSelect(thumbnail, event)}>
                                <ImageThumbnail
                                    thumbnail={thumbnail}
                                    selecting={selecting}
                                    handleSelect={() => {}} // We handle the click on the wrapper div
                                    isGallery={isGallery}
                                    isSimpleMode={false}
                                    isSelected={isSelected}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </Container>
    )
}