import { GalleryImage } from "@/features/userImages/imagesTypes"
import { Button, Form } from "react-bootstrap"
import { useEffect, useState } from "react"

export const ImageEffectsPane = ({imageId, galleryImageEffects, isEditing, handleImageZChange, handleImageLighting } : 
    {imageId: string | null, galleryImageEffects: GalleryImage | null, isEditing: boolean, 
        handleImageZChange: (newZ : number) => void, handleImageLighting: (color: string, intensity: number) => void}) => {
    const [zIndex, setZIndex] = useState(galleryImageEffects? galleryImageEffects.positionZ : 0)
    const [lightingColor, setLightingColor] = useState(galleryImageEffects? galleryImageEffects.lightingColor : "#ffffff")
    const [lightingIntensity, setLightingIntensity] = useState(galleryImageEffects? galleryImageEffects.lightingIntensity : 0)

    useEffect(() => {
        if (galleryImageEffects) {
            console.log(galleryImageEffects)
            setZIndex(galleryImageEffects.positionZ)
            setLightingColor(galleryImageEffects.lightingColor)
            setLightingIntensity(galleryImageEffects.lightingIntensity)
        }
    }, [galleryImageEffects]);
    
    if (!imageId) {
        return (<div className="p-3"><p>No image selected. Click on an image to check out image details!</p></div>)
    }
    return (
            <div className="p-3">
                <Form.Group className="p-3">
                    <Form.Label>Z-Index</Form.Label>
                    <Form.Control
                        type="number"
                        step={1}
                        min={0}
                        max={989}
                        className="tw:[&::-webkit-inner-spin-button]:appearance-none tw:w-15"
                        id="zIndex"
                        value={zIndex}
                        disabled={!isEditing}
                        onChange={e => {
                            let newZ = Number(e.target.value)
                            if (newZ > 989) newZ = 989
                            if (newZ < 0) newZ = 0
                            setZIndex(newZ)
                            handleImageZChange(newZ)
                        }}
                    />
                </Form.Group>
                <Form.Group className="p-3">
                    <Form.Label>Image Lighting Colour</Form.Label>
                    <div className="d-flex">
                        <div className="p-2">
                            <Form.Control type="color" value={lightingColor} id="color" disabled={!isEditing} onChange={(e) => setLightingColor(e.target.value)}/>
                        </div>
                        <div className="p-2">
                            <Button variant="primary" onClick={(e) => handleImageLighting(lightingColor, lightingIntensity)} disabled={!isEditing}>
                                Apply Lighting Colour
                            </Button>
                        </div>
                    </div>
                </Form.Group>
                <Form.Group className="p-3">
                    <Form.Label>Image Lighting Intensity</Form.Label>
                    <Form.Range min="0" max="10" step="0.05" disabled={!isEditing} value={lightingIntensity} onChange={(e) => {
                        setLightingIntensity(Number(e.target.value))
                        handleImageLighting(lightingColor, Number(e.target.value))}}/>
                    <p>Intensity: {lightingIntensity}</p>
                </Form.Group>
            </div>
    )
}