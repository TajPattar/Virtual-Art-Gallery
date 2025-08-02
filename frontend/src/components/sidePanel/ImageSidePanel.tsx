import { useEffect, useState } from 'react'
import Tab from 'react-bootstrap/Tab';
import Col from 'react-bootstrap/Col';
import Nav from 'react-bootstrap/Nav';
import { Button } from 'react-bootstrap';

import { Gallery, GalleryImage } from '@/features/userImages/imagesTypes';

import { ImageDetailsTab } from './ImageDetailsTab';
import { GalleryDetailsTab } from './GalleryDetailsTab';
import { BackgroundDetailsTab } from './BackgroundDetailsTab';
import { UploadPane } from './UploadPane';
import { ImageEffectsPane } from './ImageEffects';
import { PositionPane } from './PositionPane';
import { TransformPane } from './TransformPane';

interface ImageSidePanelProps {
    imageId: string | null
    currentUser: string | null
    gallery: Gallery
    isEditing: boolean
    visible: boolean
    handlePanelVisible: () => void
    handleRemove: () => void
    handleBgColor: (newColor: string) => void
    handleBgEffects: () => void
    handleNextImage: (index: number) => void
    handleBgImg: (img: string, file: File | null) => void
    handleNumRows: (rows: number) => void
    handleNumCols: (rows: number) => void
    handleLighting: (color: string, intensity: number) => void
    getImgPositionsTheme: () => void
    getImgPositionsKmeans: (refImg: string, thumbnail: boolean) => void
    sidePanelScrollRef?: React.RefObject<HTMLDivElement>
    processingTheme: boolean
    handleImageZChange: (newZ: number) => void
    handleImageLighting: (color: string, intensity: number) => void
    galleryImageEffects: GalleryImage | null
    galleryEffects: Gallery
    inGalleryImages: GalleryImage[]
    isRealGallery: boolean
    activePane?: string
    handleKeepRatio: () => void
    handleImageHSBC: (hue: number, saturation: number, brightness: number, contrast: number) => void
    defaultKeepAspectRatio: boolean
    handleCropping: (x: number, y: number, z: number, w: number) => void
    handleShape: (shape: string) => void
    onTagClick: (tag: string) => void
    setImages?: (galleryImages: GalleryImage[]) => void
    handleNavigationConfirm: (path: string) => void;
}

// side panel ref: https://www.w3schools.com/howto/tryit.asp?filename=tryhow_js_sidenav
export const ImageSidePanel: React.FunctionComponent<ImageSidePanelProps> = ({ imageId, currentUser, gallery, isEditing, visible, handlePanelVisible, handleRemove, handleBgColor,
    handleBgEffects, handleBgImg, handleNumRows, handleNumCols, handleNextImage, handleLighting, getImgPositionsTheme, getImgPositionsKmeans,
    activePane, sidePanelScrollRef, processingTheme, handleImageZChange, galleryImageEffects, inGalleryImages, isRealGallery, onTagClick, setImages,
    handleKeepRatio, handleImageHSBC, galleryEffects, defaultKeepAspectRatio, handleCropping, handleShape, handleNavigationConfirm }) => {
    const [key, setKey] = useState<string>('Image');
    
    // TODO: maybe better to directly pass this into side panel?
    const currImage = inGalleryImages.find(img => img.imageId._id === imageId)?.imageId

    useEffect(() => {
        if (activePane === 'upload') {
            setKey("Add Images")
        } else if (imageId != null) {
            setKey("Image")
        } else if (activePane === 'details') {
            setKey("Gallery")
        }
    }, [imageId, activePane]);

    // ref: https://react-bootstrap.netlify.app/docs/components/tabs/#custom-tab-layout
    return (
        <div className="sidenav" style={{ width: (visible ? '40%' : 0) }}>
            <Tab.Container defaultActiveKey="Image" activeKey={key} onSelect={(k) => setKey(k!)}>
                <div className='d-flex' style={{ height: '100%' }}>
                    <div className='flex-shrink-1'>
                        <Col className='bg-light'>
                            <Nav variant="pills" className="flex-column">
                                <Nav.Item>
                                    <Nav.Link
                                        eventKey="Image"
                                        className="tour-image-tab"
                                        data-tour="image-tab"
                                    >
                                        Image
                                    </Nav.Link>
                                </Nav.Item>
                                {isRealGallery &&
                                    <>
                                        <Nav.Item>
                                            <Nav.Link
                                                eventKey="Image Effects"
                                                className="tour-image-effects-tab"
                                                data-tour="image-effects-tab"
                                            >
                                                Image<br></br>Effects
                                            </Nav.Link>
                                        </Nav.Item>
                                        <Nav.Item>
                                            <Nav.Link
                                                eventKey="Gallery"
                                                className="tour-gallery-tab"
                                                data-tour="gallery-tab"
                                            >
                                                Gallery
                                            </Nav.Link>
                                        </Nav.Item>
                                        <Nav.Item>
                                            <Nav.Link
                                                eventKey="Background"
                                                className="tour-background-tab"
                                                data-tour="background-tab"
                                            >
                                                Background
                                            </Nav.Link>
                                        </Nav.Item>
                                        {isEditing &&
                                            <>
                                                <Nav.Item>
                                                    <Nav.Link
                                                        eventKey="Transform Settings"
                                                        className="tour-transform-settings-tab"
                                                        data-tour="transform-settings-tab"
                                                    >
                                                        Transform Settings
                                                    </Nav.Link>
                                                </Nav.Item>
                                                <Nav.Item>
                                                    <Nav.Link
                                                        eventKey="Add Images"
                                                        className="tour-add-images-tab"
                                                        data-tour="add-images-tab"
                                                    >
                                                        Add Images
                                                    </Nav.Link>
                                                </Nav.Item>
                                                <Nav.Item>
                                                    <Nav.Link
                                                        eventKey="Position Images"
                                                        className="tour-position-images-tab"
                                                        data-tour="position-images-tab"
                                                    >
                                                        Position<br></br>Images
                                                    </Nav.Link>
                                                </Nav.Item>
                                            </>
                                        }
                                    </>
                                }
                            </Nav>
                        </Col>
                    </div>
                    <Col className='flex-grow'>
                        <Tab.Content>
                            <div ref={sidePanelScrollRef} />
                            <div className='d-flex justify-content-between'>
                                <h3 className='px-3'>{key}</h3>
                                <Button
                                    variant="danger"
                                    onClick={() => handlePanelVisible()}
                                    style={{ position: 'absolute', right: 0, zIndex: 1 }}
                                    className="tour-close-button"
                                    data-tour="close-button"
                                >
                                    &times;
                                </Button>
                            </div>
                            <Tab.Pane eventKey="Image">
                                <ImageDetailsTab
                                    imageId={imageId}
                                    currentUser={currentUser}
                                    isEditing={isEditing}
                                    handleRemove={handleRemove}
                                    handleNextImage={handleNextImage}
                                    onTagClick={onTagClick}
                                    setImages={setImages}
                                />
                            </Tab.Pane>
                            {isRealGallery && <>
                                <Tab.Pane eventKey="Image Effects">
                                    <ImageEffectsPane
                                        imageId={imageId}
                                        galleryImageEffects={galleryImageEffects}
                                        isEditing={isEditing}
                                        handleImageZChange={handleImageZChange}
                                        handleImageHSBC={handleImageHSBC}
                                defaultKeepAspectRatio={defaultKeepAspectRatio}
                                imageUrl={currImage?.imageUrl}
                                imageWidth={currImage?.width}
                                imageHeight={currImage?.height}
                                handleCropping={handleCropping}
                                handleShape={handleShape}
                                    />
                                </Tab.Pane>
                                <Tab.Pane eventKey="Gallery">
                                    <GalleryDetailsTab
                                        isEditing={isEditing}
                                        gallery={gallery}
                                        currentUser={currentUser}
                                    />
                                </Tab.Pane>
                                <Tab.Pane eventKey="Background">
                                    <BackgroundDetailsTab
                                        isEditing={isEditing}
                                        handleBgColor={handleBgColor}
                                        galleryEffects={galleryEffects}
                                        handleBgEffects={handleBgEffects}
                                        handleBgImg={handleBgImg}
                                        handleNumCols={handleNumCols}
                                        handleNumRows={handleNumRows}
                                        handleLighting={handleLighting}
                                    />
                                </Tab.Pane>
                                {isEditing && <>
                        <Tab.Pane eventKey="Transform Settings">
                            <TransformPane 
                                handleKeepRatio={handleKeepRatio}
                            />
                        </Tab.Pane>
                                    <Tab.Pane eventKey="Add Images">
                                        <UploadPane
                                            inGalleryImages={inGalleryImages}
                                            visibility={gallery.visibility}
                                            handleClickedUpload={() => handleNavigationConfirm("/upload")}
                                        />
                                    </Tab.Pane>
                                    <Tab.Pane eventKey="Position Images">
                                        <PositionPane
                                            getImgPositionsKmeans={getImgPositionsKmeans}
                                            getImgPositionsTheme={getImgPositionsTheme}
                                            processingTheme={processingTheme}
                                            numberOfImages={inGalleryImages.length}
                                        />
                                    </Tab.Pane>
                                </>}
                            </>}
                        </Tab.Content>
                    </Col>
                </div>
            </Tab.Container>
        </div>
    )
}