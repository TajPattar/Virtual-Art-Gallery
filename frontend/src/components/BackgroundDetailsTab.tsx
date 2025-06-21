import { useState } from 'react';

import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';

import {type Gallery} from '@/api/utils'

export const BackgroundDetailsTab = ({isEditing, gallery, handleBgColor, handleBgEffects, handleBgImg, handleNumRows, handleNumCols} : 
    {isEditing:boolean, gallery:Gallery, handleBgColor: (newColor:string) => void, handleBgEffects: () => void,
        handleBgImg: (img:string) => void, handleNumRows: (rows:number) => void, handleNumCols: (rows:number) => void
     }) => {
    const [color, setColor] = useState(gallery.bgColor)
    const [rows, setRows] = useState(gallery.bgRepeatRows)
    const [cols, setCols] = useState(gallery.bgRepeatColumns)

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
                        <Button variant="primary" onClick={() => handleBgColor(color)} disabled={!isEditing}>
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
                <Form.Label>Background Image</Form.Label>
                    <Form.Control type="file" disabled={!isEditing} onChange={(e) => {
                    e.preventDefault();
                    const imageUrl = URL.createObjectURL(e.target.files?.[0]);
                    handleBgImg(imageUrl)
                    }}/>
                    <div className="py-2">
                    <Button variant="primary" disabled={!isEditing} onClick={() => {handleBgImg("")}}>Remove Image</Button>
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