import { GalleryImage } from "@/features/userImages/imagesTypes"
import { Form } from "react-bootstrap"
import { useEffect, useState } from "react"

export const ImageEffectsPane = ({imageId, galleryImageEffects, isEditing, handleImageZChange} : 
    {imageId: string | null, galleryImageEffects: GalleryImage | null, isEditing: boolean, handleImageZChange: (newZ : number) => void}) => {
    const [zIndex, setZIndex] = useState(galleryImageEffects? galleryImageEffects.positionZ : 0)

    useEffect(() => {
        console.log(galleryImageEffects)
        setZIndex(galleryImageEffects? galleryImageEffects.positionZ : 0)
    }, [galleryImageEffects]);
    
    if (!imageId) {
        return (<div className="p-3"><p>No image selected. Click on an image to check out image details!</p></div>)
    }
    return (
            <div className="p-3">
                <Form.Group className="py-3">
                    <Form.Label>Z-Index</Form.Label>
                    <Form.Control
                        type="number"
                        step={1}
                        className="tw:[&::-webkit-inner-spin-button]:appearance-none tw:w-15"
                        id="zIndex"
                        value={zIndex}
                        disabled={!isEditing}
                        onChange={e => {
                            const newZ = Number(e.target.value)
                            setZIndex(newZ)
                            handleImageZChange(newZ)
                        }}
                    />
                </Form.Group>
            </div>
    )
}