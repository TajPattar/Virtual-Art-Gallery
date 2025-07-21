import { useState } from 'react';

import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';

import { Gallery } from '@/features/userImages/imagesTypes';

export const BackgroundDetailsTab = ({isEditing, gallery, handleBgColor, handleBgEffects, handleBgImg, handleNumRows, handleNumCols, handleLighting} : 
    {isEditing:boolean, gallery:Gallery, handleBgColor: (newColor:string) => void, handleBgEffects: () => void,
        handleBgImg: (img:string, file:File | null) => void, handleNumRows: (rows:number) => void, handleNumCols: (rows:number) => void,
        handleLighting: (color:string, intensity:number) => void
     }) => {
    const [color, setColor] = useState(gallery.backgroundColor)
    const [rows, setRows] = useState(gallery.backgroundImageRows)
    const [cols, setCols] = useState(gallery.backgroundImageCols)
    const [lightingColor, setLightingColor] = useState(gallery.lightingColor)
    const [lightingIntensity, setLightingIntensity] = useState(gallery.lightingIntensity)

    const changeBackgroundImage = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        const file = e.target.files?.[0];
        if (file) {
            const imageUrl = URL.createObjectURL(file);
            handleBgImg(imageUrl, file)
        }
    }

    // might be nice to show settings w/o letting others edit?
    return (
        <>
        <Form className="">
            <Form.Group className="p-3">
                <Form.Label>Background Colour</Form.Label>
                <div className="d-flex">
                    <div className="p-2">
                        <Form.Control type="color" defaultValue={color} id="color" disabled={!isEditing} onChange={(e) => setColor(e.target.value)}/>
                    </div>
                    <div className="p-2">
                        <Button variant="primary" onClick={() => handleBgColor(color)} disabled={!isEditing}>
                            Apply Colour
                        </Button>
                    </div>
                </div>
            </Form.Group>
            <Form.Group className="p-3">
                <Form.Label>Gallery Lighting Colour</Form.Label>
                <div className="d-flex">
                    <div className="p-2">
                        <Form.Control type="color" defaultValue={lightingColor} id="color" disabled={!isEditing} onChange={(e) => setLightingColor(e.target.value)}/>
                    </div>
                    <div className="p-2">
                        <Button variant="primary" onClick={(e) => handleLighting(lightingColor, lightingIntensity)} disabled={!isEditing}>
                            Apply Lighting Colour
                        </Button>
                    </div>
                </div>
            </Form.Group>
            <Form.Group className="p-3">
                <Form.Label>Gallery Lighting Intensity</Form.Label>
                <Form.Range min="0" max="10" step="0.05" disabled={!isEditing} defaultValue={lightingIntensity} onChange={(e) => {
                    setLightingIntensity(Number(e.target.value))
                    handleLighting(lightingColor, Number(e.target.value))}}/>
                <p>Intensity: {lightingIntensity}</p>
            </Form.Group>
            <Form.Group className="p-3">
                <Form.Label>Background Effects</Form.Label>
                <Form.Check type="checkbox" id="stars" label="Stars" disabled={!isEditing} defaultChecked={gallery.backgroundEffects.stars} onChange={() => handleBgEffects()}/>
            </Form.Group>
            <Form.Group className="p-3" controlId="formFile">
                <Form.Label>Background Image</Form.Label>
                    <Form.Control type="file" accept="image/*" disabled={!isEditing} onChange={changeBackgroundImage}/>
                    <div className="py-2">
                        <Button variant="primary" disabled={!isEditing} onClick={() => {handleBgImg("", null)}}>
                            Remove Image
                        </Button>
                    </div>
            </Form.Group>
            <Form.Group className="p-3" controlId="formFile">
                <Form.Label>Repeat Background Image Rows</Form.Label>
                <div>
                    <Button variant="primary" disabled={!isEditing || rows === 1} onClick={() => {
                        handleNumRows(rows -1)
                        setRows(rows-1)
                    }}>-</Button>{rows}
                    <Button variant="primary" disabled={!isEditing} onClick={() => {
                        handleNumRows(rows + 1)
                        setRows(rows+1)
                    }}>+</Button>
                </div>
            </Form.Group>
            <Form.Group className="p-3" controlId="formFile">
                <Form.Label>Repeat Background Image Columns</Form.Label>
                <div>
                    <Button variant="primary" disabled={!isEditing || cols === 1} onClick={() => {
                        handleNumCols(cols -1)
                        setCols(cols-1)
                    }}>-</Button>{cols}
                    <Button variant="primary" disabled={!isEditing} onClick={() => {
                        handleNumCols(cols + 1)
                        setCols(cols+1)
                    }}>+</Button>
                </div>
            </Form.Group>
            </Form>
        </>
    )
}