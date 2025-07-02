import { useEffect, useState } from 'react'
import Tab from 'react-bootstrap/Tab';
import Col from 'react-bootstrap/Col';
import Nav from 'react-bootstrap/Nav';
import { Button } from 'react-bootstrap';

import {type Gallery} from '@/api/utils'

import { ImageDetailsTab } from './ImageDetailsTab';
import { GalleryDetailsTab } from './GalleryDetailsTab';
import { BackgroundDetailsTab } from './BackgroundDetailsTab';
import { UploadPane } from './UploadPane';

// side panel ref: https://www.w3schools.com/howto/tryit.asp?filename=tryhow_js_sidenav
export const ImageSidePanel = ({ imageId, currentUser, gallery, isEditing, visible, handlePanelVisible, handleRemove, handleBgColor, 
    handleBgEffects, handleBgImg, handleNumRows, handleNumCols, handleNextImage, handleLighting }:
    { imageId:number, currentUser:string, gallery:Gallery, isEditing:boolean, visible: boolean, handlePanelVisible: () => void,
        handleRemove: () => void, handleBgColor: (newColor:string) => void, handleBgEffects: () => void, handleNextImage: (index:number) => void,
        handleBgImg: (img:string) => void, handleNumRows: (rows:number) => void, handleNumCols: (rows:number) => void, handleLighting: (color:string, intensity:number) => void }) => {
    
    const [key, setKey] = useState<string>('Image');
    
    useEffect(() => {
        if (imageId != null) {
            setKey("Image")
        }
    }, [imageId]);

    // ref: https://react-bootstrap.netlify.app/docs/components/tabs/#custom-tab-layout
    return(
        <div className="sidenav" style={{ width: (visible ? '30vw' : 0) }}>
            <Tab.Container defaultActiveKey="Image" activeKey={key} onSelect={(k) => setKey(k!)}>
                <div className='d-flex' style={{height:'100%'}}>
                    <Col className='bg-light'>
                        <Nav variant="pills" className="flex-column">
                            <Nav.Item>
                                <Nav.Link eventKey="Image">Image</Nav.Link>
                            </Nav.Item>
                            <Nav.Item>
                                <Nav.Link eventKey="ImageEffects">Image Effects</Nav.Link>
                            </Nav.Item>
                            <Nav.Item>
                                <Nav.Link eventKey="Gallery">Gallery</Nav.Link>
                            </Nav.Item>
                            <Nav.Item>
                                <Nav.Link eventKey="Background">Background</Nav.Link>
                            </Nav.Item>
                            <Nav.Item>
                                <Nav.Link eventKey="Upload">Upload</Nav.Link>
                            </Nav.Item>
                        </Nav>
                    </Col>
                    <Col className='flex-fill'>
                    <Tab.Content>
                        <div className='d-flex justify-content-end'>
                            <Button variant="danger" onClick={() => handlePanelVisible()}>
                                &times;
                            </Button>
                        </div>
                        <Tab.Pane eventKey="Image">
                            <ImageDetailsTab 
                                imageId = {imageId}
                                currentUser={currentUser}
                                isEditing={isEditing}
                                handleRemove={handleRemove}
                                handleNextImage={handleNextImage}
                            />
                        </Tab.Pane>
                        <Tab.Pane eventKey="ImageEffects">
                            Second tab content
                        </Tab.Pane>
                        <Tab.Pane eventKey="Gallery">
                            <GalleryDetailsTab 
                                isEditing = {isEditing}
                                gallery = {gallery}
                                currentUser={currentUser}
                            />
                        </Tab.Pane>
                        <Tab.Pane eventKey="Background">
                            <BackgroundDetailsTab 
                                isEditing={isEditing}
                                handleBgColor = {handleBgColor}
                                gallery={gallery}
                                handleBgEffects = {handleBgEffects}
                                handleBgImg={handleBgImg}
                                handleNumCols={handleNumCols}
                                handleNumRows={handleNumRows}
                                handleLighting={handleLighting}
                            />
                        </Tab.Pane>
                        <Tab.Pane eventKey="Upload">
                            <UploadPane 
                                currentUser={currentUser}
                            />
                        </Tab.Pane>
                    </Tab.Content>
                    </Col>
                </div>
            </Tab.Container>
        </div>
    )
}
