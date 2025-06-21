import { useState } from 'react';

import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';

import {type Gallery} from '@/api/utils'

export const BackgroundDetailsTab = ({isEditing, gallery, handleBgColor, handleBgEffects} : 
    {isEditing:boolean, gallery:Gallery, handleBgColor: (newColor:string) => void, handleBgEffects: () => void }) => {
    const [color, setColor] = useState(gallery.bgColor)

    // might be nice to show settings w/o letting others edit?
    return (
        <>
        {/* <div>
            <input type="color" id="color" name="color" defaultValue="#e66465" disabled={!isEditing} onChange={(e) => {handleBgColor(e.target.value)}}/>
            <label htmlFor="color">Background Colour</label>
        </div> */}
        <Form className="">
            <Form.Group className="p-3">
                <Form.Label>Background Colour</Form.Label>
                <div className="d-flex">
                    <div className="p-2">
                        <Form.Control type="color" defaultValue={color} id="color" disabled={!isEditing} onChange={(e) => setColor(e.target.value)}/>
                    </div>
                    <div className="p-2">
                        <Button variant="primary" onClick={() => handleBgColor(color)}>
                            Change Colour
                        </Button>
                    </div>
                </div>
            </Form.Group>
            <Form.Group className="p-3">
                <Form.Label>Background Effects</Form.Label>
                <Form.Check type="checkbox" id="stars" label="Stars" disabled={!isEditing} defaultChecked={gallery.bgEffects.stars} onChange={() => handleBgEffects()}/>
            </Form.Group>
            <Form.Group className="p-3" controlId="formFile">
                <Form.Label>Background Image Pattern</Form.Label>
                <Form.Control type="file" />
            </Form.Group>
            </Form>
        </>
    )
}