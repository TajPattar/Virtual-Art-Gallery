import { Form, Button, Modal, OverlayTrigger, Tooltip } from "react-bootstrap"
import { BasicConfirm } from "../BasicConfirm"
import { useState, useEffect } from "react"
import { DrawingPane } from "./DrawingPane"

export const PositionPane = ({getImgPositionsTheme, getImgPositionsKmeans, processingTheme, numberOfImages} : 
    {getImgPositionsTheme: () => void, getImgPositionsKmeans: (refImage:string, cropThumbnail:boolean) => void, processingTheme: boolean, numberOfImages: number}) => {
    
    const [showDrawingPane, setShowDrawingPane] = useState(false)
    useEffect(() => {
        if (!processingTheme) {
            // or maybe only close when there's no error?
            setShowDrawingPane(false)
        }
    }, [processingTheme]);

    function getImagePosUsingRef(refImage:string, cropThumbnail:boolean) {
        getImgPositionsKmeans(refImage, cropThumbnail)
        // setShowDrawingPane(false)
    }

    return(
        <div className="">
            <Form.Group className="p-3">
                <Form.Label>Position by Theme</Form.Label>
                <div className="py-2">
                    {numberOfImages <= 1 ? (
                        <OverlayTrigger
                            placement="top"
                            overlay={
                            <Tooltip>
                                Must have at least two images in gallery to generate new positions.
                            </Tooltip>
                            }
                        >
                            <span className="d-inline-block">
                            <BasicConfirm
                                title="New Image Positions"
                                body="Generate new image positions based on theme using ML? WARNING: This will change all your current image positions!"
                                disabled={true}
                                handleConfirm={getImgPositionsTheme}
                                isConfirming={processingTheme}
                            />
                            </span>
                        </OverlayTrigger>
                    ) : (
                        <BasicConfirm
                            title="New Image Positions"
                            body="Generate new image positions based on theme using ML? WARNING: This will change all your current image positions!"
                            disabled={numberOfImages <= 1}
                            handleConfirm={getImgPositionsTheme}
                            isConfirming={processingTheme}
                        />
                    )}
                </div>
            </Form.Group>
            <Form.Group className="p-3">
                <Form.Label>Position using Reference Drawing</Form.Label>
                <div className="py-2">
                    {numberOfImages <= 1 ? (
                        <OverlayTrigger
                            placement="top"
                            overlay={
                            <Tooltip>
                                Must have at least two images in gallery to generate new positions.
                            </Tooltip>
                            }
                        >
                            <button className="btn btn-primary tw:pointer-events-auto" onClick={() => { setShowDrawingPane(true) }} disabled={numberOfImages <= 1}>Open Drawing Pane</button>
                        </OverlayTrigger>
                    ) : (
                        <button className="btn btn-primary tw:pointer-events-auto" onClick={() => { setShowDrawingPane(true) }} disabled={numberOfImages <= 1}>Open Drawing Pane</button>

                    )}
                    <Modal fullscreen show={showDrawingPane} onHide={() => {setShowDrawingPane(false)}}>
                        <Modal.Header closeButton>
                            <Modal.Title>Drawing Pane</Modal.Title>
                        </Modal.Header>
                        <DrawingPane 
                            hideDrawingPane={() => setShowDrawingPane(false)}
                            saveDrawingImage={getImagePosUsingRef}
                            processingRequest={processingTheme}
                        />
                    </Modal>
                </div>
            </Form.Group>
        </div>
    )
}