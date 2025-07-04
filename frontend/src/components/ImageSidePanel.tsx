import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';

import { useAppDispatch, useAppSelector } from '@/app/hooks'
import {type Gallery} from '@/api/utils'

import { ImageDetailsTab } from './ImageDetailsTab';
import { GalleryDetailsTab } from './GalleryDetailsTab';
import { BackgroundDetailsTab } from './BackgroundDetailsTab';

// side panel ref: https://www.w3schools.com/howto/tryit.asp?filename=tryhow_js_sidenav
export const ImageSidePanel = ({ imageId, currentUser, gallery, isEditing, handleRemove, handleSave, handleBgColor, handleBgEffects, handleBgImg, handleNumRows, handleNumCols }:
    { imageId:string | null, currentUser:string | null , gallery:Gallery, isEditing:boolean,
        handleRemove: () => void, handleSave: () => void, handleBgColor: (newColor:string) => void, handleBgEffects: () => void,
        handleBgImg: (img:string) => void, handleNumRows: (rows:number) => void, handleNumCols: (rows:number) => void }) => {
    const [visible, setVisible] = useState(false);
    const [key, setKey] = useState<string>('Image');
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        if (!visible && imageId != null) {
            setKey("Image")
            setVisible(true);
        }
        if (!imageId) {
            setVisible(false);
        }
    }, [imageId]);

    useEffect(() => {
        if (key === "Close") {
            setVisible(false);
        }
    }, [key])

    const isRealGallery = gallery && gallery._id;

    return(
        <div className="sidenav" style={{ width: (visible ? '375px' : 0) }}>
            <Tabs
                defaultActiveKey="Image"
                className="mb-3"
                activeKey={key}
                onSelect={(k) => setKey(k!)}
                fill
            >
                <Tab eventKey="Image" title="Image">
                    <ImageDetailsTab 
                    imageId = {imageId}
                    currentUser={currentUser}
                    isEditing={isEditing}
                    handleRemove={handleRemove}
                    />
                </Tab>
                <Tab eventKey="Gallery" title="Gallery" disabled={!isRealGallery}>
                    <GalleryDetailsTab 
                        isEditing = {isEditing}
                        handleSave = {handleSave}
                        gallery = {gallery}
                        currentUser={currentUser}
                    />
                </Tab>
                <Tab eventKey="Background" title="Background" disabled={!isRealGallery}>
                    <BackgroundDetailsTab 
                        isEditing={isEditing}
                        handleBgColor = {handleBgColor}
                        gallery={gallery}
                        handleBgEffects = {handleBgEffects}
                        handleBgImg={handleBgImg}
                        handleNumCols={handleNumCols}
                        handleNumRows={handleNumRows}
                    />
                </Tab>
                <Tab eventKey="Close" title='&times;' className="text-danger">
                </Tab>
            </Tabs>
        </div>
    )
}
