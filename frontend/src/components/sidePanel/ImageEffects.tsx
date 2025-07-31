import { GalleryImage } from "@/features/userImages/imagesTypes"
import { Button, Form, Modal } from "react-bootstrap"
import { useEffect, useState } from "react"
import { CroppingCanvas } from "./CroppingCanvas"

export const ImageEffectsPane = ({imageId, galleryImageEffects, isEditing, defaultKeepAspectRatio, imageUrl, imageWidth, imageHeight,
     handleImageZChange, handleImageHSBC, handleCropping, handleShape } : 
    {imageId: string | null, galleryImageEffects: GalleryImage | null, isEditing: boolean, defaultKeepAspectRatio: boolean,
        imageUrl: string | undefined, imageWidth: number | undefined, imageHeight: number | undefined,
        handleImageZChange: (newZ : number) => void, handleCropping: (x: number, y: number, z: number, w: number) => void,
        handleShape: (shape: string) => void,
        handleImageHSBC: (hue: number, saturation: number, brightness: number, contrast: number) => void}) => {
    const [zIndex, setZIndex] = useState(galleryImageEffects? galleryImageEffects.positionZ : 0)
    const [hue, setHue] = useState(galleryImageEffects? galleryImageEffects.hue : 0)
    const [brightness, setBrightness] = useState(galleryImageEffects? galleryImageEffects.brightness : 0)
    const [saturation, setSaturation] = useState(galleryImageEffects? galleryImageEffects.saturation : 0)
    const [contrast, setContrast] = useState(galleryImageEffects? galleryImageEffects.contrast : 0)
    const [shape, setShape] = useState(galleryImageEffects? galleryImageEffects.shape : '')

    const [showCropping, setShowCropping] = useState(false)

    useEffect(() => {
        if (galleryImageEffects) {
            // console.log(galleryImageEffects)
            setZIndex(galleryImageEffects.positionZ)
            setHue(galleryImageEffects.hue)
            setBrightness(galleryImageEffects.brightness)
            setSaturation(galleryImageEffects.saturation)
            setContrast(galleryImageEffects.contrast)
            setShape(galleryImageEffects.shape)
        }
    }, [galleryImageEffects]);
    
    if (!imageId) {
        return (<div className="p-3"><p>No image selected. Click on an image to check out image details!</p></div>)
    }

    const shapes = ["square", "circle", "star"]
    const shapeChecks = shapes.map(s => {
        return(
            <Form.Check
                type='radio'
                label={s}
                id={s}
                key={s}
                checked={shape === s}
                onChange={() => {
                    setShape(s)
                    handleShape(s)
                }}
            />
        )
    })

    return (
            <div className="p-3">
                <Form.Group className="p-3">
                    <Form.Label>Z-Index</Form.Label>
                    <Form.Control
                        type="number"
                        step={1}
                        min={0}
                        max={998}
                        className="tw:[&::-webkit-inner-spin-button]:appearance-none tw:w-15"
                        id="zIndex"
                        value={zIndex}
                        disabled={!isEditing}
                        onChange={e => {
                            let newZ = Number(e.target.value)
                            if (newZ > 998) newZ = 998
                            if (newZ < 0) newZ = 0
                            setZIndex(newZ)
                            handleImageZChange(newZ)
                        }}
                    />
                </Form.Group>
                <Form.Group className="p-3">
                    <Form.Label>Hue</Form.Label>
                    <Form.Range min="0" max="1.0" step="0.005" disabled={!isEditing} value={hue} onChange={(e) => {
                        const newHue = Number(e.target.value)
                        setHue(newHue)
                        handleImageHSBC(newHue, saturation, brightness, contrast)
                    }}/>
                    <p>Hue: {hue}</p>
                </Form.Group>
                <Form.Group className="p-3">
                    <Form.Label>Saturation</Form.Label>
                    <Form.Range min="0" max="1.0" step="0.005" disabled={!isEditing} value={saturation} onChange={(e) => {
                        const newSaturation = Number(e.target.value)
                        setSaturation(newSaturation)
                        handleImageHSBC(hue, newSaturation, brightness, contrast)
                    }}/>
                    <p>Saturation: {saturation}</p>
                </Form.Group>
                <Form.Group className="p-3">
                    <Form.Label>Brightness</Form.Label>
                    <Form.Range min="0" max="1.0" step="0.005" disabled={!isEditing} value={brightness} onChange={(e) => {
                        const newBrightness = Number(e.target.value)
                        setBrightness(newBrightness)
                        handleImageHSBC(hue, saturation, newBrightness, contrast)
                    }}/>
                    <p>Brightness: {brightness}</p>
                </Form.Group>
                <Form.Group className="p-3">
                    <Form.Label>Contrast</Form.Label>
                    <Form.Range min="0" max="1.0" step="0.005" disabled={!isEditing} value={contrast} onChange={(e) => {
                        const newContrast = Number(e.target.value)
                        setContrast(newContrast)
                        handleImageHSBC(hue, saturation, brightness, newContrast)
                    }}/>
                    <p>Contrast: {contrast}</p>
                </Form.Group>
                <Form.Group className="p-3">
                <Form.Label>Crop</Form.Label>
                    <div className="py-2">
                        <button className="btn btn-primary tw:pointer-events-auto" disabled={!isEditing} onClick={() => { setShowCropping(true)}}>Crop Image</button>
                        <Modal fullscreen show={showCropping} onHide={() => {setShowCropping(false)}}>
                            <Modal.Header closeButton>
                                <Modal.Title>Crop Image</Modal.Title>
                            </Modal.Header>
                            <CroppingCanvas 
                                hideModal={() => setShowCropping(false)}
                                saveCropping={handleCropping}
                                defaultKeepAspectRatio={defaultKeepAspectRatio}
                                imageUrl={imageUrl}
                                imageWidth={imageWidth}
                                imageHeight={imageHeight}
                            />
                        </Modal>
                    </div>
                </Form.Group>
                <Form.Group>
                <Form.Label>Shape</Form.Label>
                    {shapeChecks}
                </Form.Group>
            </div>
    )
}