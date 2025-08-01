import { Canvas, useLoader } from "@react-three/fiber"
import { CameraControls, CameraControlsImpl } from "@react-three/drei";
import { GalleryImage } from "../GalleryImage"
import { useState, useRef } from "react";
import * as THREE from "three";
import { Button, Modal } from "react-bootstrap"

import { TransformBox } from "@/api/constants";
import { toStaticUrl } from "@/api/urls";

const { ACTION } = CameraControlsImpl;

export const CroppingCanvas = ({hideModal, saveCropping, defaultKeepAspectRatio, imageUrl, imageWidth, imageHeight}) => {
    const [dragging, setDragging] = useState(TransformBox.COUNT)
    const [keepAspectRatio, setKeepAspectRatio] = useState(false)

    const cropRef = useRef()
    const cameraControlRef = useRef()
    const vector = new THREE.Vector3();
    const width = 10 * imageWidth / imageHeight
    const height = 10

    // TODO: duplicated from gallery map here, consider refactoring
    function handleResizeStart(mode) {
        setDragging(mode)
    }

    function handleResizeEnd() {
        if (dragging !== TransformBox.COUNT) {
            cropRef.current.handleResizeEnd(dragging)
        }
        setDragging(TransformBox.COUNT)
    }

    function handleMouseMove(event) {
        if (dragging !== TransformBox.COUNT) {
            clientToCanvasCoord(event)
            cropRef.current.handleResize(vector, 
            defaultKeepAspectRatio ? !keepAspectRatio : keepAspectRatio) // invert controls if default is set alr
        }
    }

    function clientToCanvasCoord(event) {
        // ref to transform mouse pos: https://stackoverflow.com/questions/13055214/mouse-canvas-x-y-to-three-js-world-x-y-z
        const camera = cameraControlRef.current._camera
        vector.set(
        (event.clientX / window.innerWidth) * 2 - 1,
        - (event.clientY / window.innerHeight) * 2 + 1,
        0,
        );
        vector.unproject(camera);
    }

    function handleCropping() {
        const details = cropRef.current.getImageDetails()
        const x = width / 2 - details.width / 2 + details.positionX
        const y = height / 2 - details.height / 2 + details.positionY
        const z = x + details.width
        const w = y + details.height
        saveCropping(Math.max(0, Math.min(1, x / width)), Math.max(0, Math.min(1, y / height)), 
        Math.max(0, Math.min(1, z / width)), Math.max(0, Math.min(1, w / height)))
        hideModal()
    }

    const img = useLoader(THREE.TextureLoader, imageUrl);
    img.colorSpace = THREE.SRGBColorSpace;

    const cropGalleryImage = {
        imageId: "0",
        rotation: 0,
        positionX: 0,
        positionY: 0,
        positionZ: 0,
        width: 10,
        height: 10,
        hue: 0,
        brightness: 0.5,
        contrast: 0.5,
        saturation: 0.5,
        cropping: {x: 0, y: 0, z: 1, w: 1}
    }

    return(
    <>
    <Modal.Body>
        <Canvas
            tabIndex='1'
            orthographic camera={{ zoom: 50, position: [0, 0, 1000] }}
            onPointerUp={handleResizeEnd}
            onMouseMove={(e) => handleMouseMove(e)}
            onKeyDown={(e) => {
                if (e.code === "ShiftLeft") setKeepAspectRatio(true)
            }}
            onKeyUp={(e) => {
                if (e.code === "ShiftLeft") setKeepAspectRatio(false)
            }}
        >
            <ambientLight intensity={3} />
            <CameraControls
                makeDefault
                ref={cameraControlRef}
                mouseButtons={
                {
                    left: ACTION.TRUCK,
                    middle: ACTION.ZOOM,
                    right: ACTION.TRUCK,
                    wheel: ACTION.ZOOM,
                }}
                touches={{
                one: ACTION.TOUCH_TRUCK,
                two: ACTION.TOUCH_ZOOM_TRUCK,
                three: ACTION.TOUCH_ZOOM_TRUCK,
                }}
            />
            <mesh position={[0,0,0]}>
                <planeGeometry args={[width, height]} />
                <meshStandardMaterial map={img} toneMapped={false} transparent color="grey"/>
            </mesh>
            <GalleryImage 
                imageUrl={toStaticUrl("/blank.png")}
                galleryImage={cropGalleryImage}
                handleClick={() => {}}
                handleDragStart={handleResizeStart}
                ref={cropRef}
                isEditing={true}
                onModified={() => {}}
                opacity={0.5}
                isCropping={true}
                visible={true}
            />
        </Canvas>
    </Modal.Body>
    <Modal.Footer>
        <Button variant="secondary" onClick={hideModal}>
            Cancel
        </Button>
        <Button variant="primary" onClick={handleCropping}>
            Confirm
        </Button>
    </Modal.Footer>
    </>)
}