import { Canvas } from "@react-three/fiber";
import { CameraControls, Center, CameraControlsImpl } from "@react-three/drei";
import { useState, useRef } from "react";
import * as THREE from "three"

import { useAppSelector } from "../app/hooks"
import { selectAllImages, selectImageById } from "../features/userImages/imagesslice";
import { ImageSidePanel } from "./ImageSidePanel"
import { GalleryImage } from "./GalleryImage";

const { ACTION } = CameraControlsImpl;

export const GalleryMapInterface = ({currentUser, isEditing}) => {
  const [currImgId, setCurrImgId] = useState(null)
  const [dragging, setDragging] = useState(0)
  const images = useAppSelector(selectAllImages)
  const vector = new THREE.Vector3();

  // better to handle this per image for dragging, after all
  function handleClick(image) {
    setCurrImgId(image)
  }

  function handleResizeStart(mode) {
    setDragging(mode)
  }

  // note: faster to report resize end on mouse up here
  // than waiting for it to propogate from children ->
  // which causes delays and still resizes AFTER letting go!
  function handleResizeEnd() {
    if (currImgId && dragging) {
      const index = images.findIndex(img => img.id === currImgId)
      resizeEndRefs.current[index].handleResizeEnd(dragging)
    }
    setDragging(0)
  }

  function handleMouseMove(event) {
    if (currImgId && dragging) {
      const index = images.findIndex(img => img.id === currImgId)

      // ref to transform mouse pos: https://stackoverflow.com/questions/13055214/mouse-canvas-x-y-to-three-js-world-x-y-z
      const camera = cameraControlRef.current._camera
      vector.set(
        (event.clientX / window.innerWidth) * 2 - 1,
        - (event.clientY / window.innerHeight) * 2 + 1,
        0,
      );
      vector.unproject(camera);
      imageRefs.current[index].handleResize(vector)
    }
  }

  const currImg = useAppSelector((state) => selectImageById(state, currImgId))

  // ref for refs: https://mattclaffey.medium.com/adding-react-refs-to-an-array-of-items-96e9a12ab40c 
  const imageRefs = useRef(new Array(images.length))
  const resizeEndRefs = useRef(new Array(images.length))
  const cameraControlRef = useRef()

  let start = 0
  const renderedImages = images.map((img, index) => {
    start += 10
    return (
    <GalleryImage
      position={[0, 0, 0]}
      size={[10, 10]}
      image={img}
      handleClick={() => handleClick(img.id)}
      key={index}
      handleDragStart={handleResizeStart}
      startPos={[start, 0, 0]}
      ref = {(e) => imageRefs.current.splice (index, 1, e)}
      resizeEndRef = {(e) => resizeEndRefs.current.splice (index, 1, e)}
    />
    )
  })

  // notes about CameraControls:
  // - dolly doesn't seem to work as well for 2d (unlike orbitcontrols), replaced dolly controls with zoom
  // - but there's a much more direct way of controlling zoom than orbitcontrols, which is nice
  return (
    <div className="" style={{height:'100vh'}}>
      <Canvas orthographic camera={{ zoom: 10, position: [0,0,100] }} 
      style={{background: '#272730'}}
      onPointerMissed={() => {setCurrImgId(null)}}
      onMouseMove={(e) => handleMouseMove(e)}
      onPointerUp={handleResizeEnd}
      > 
        <Center>
          {renderedImages}
          <CameraControls
            makeDefault
            ref={cameraControlRef}
            mouseButtons={
              {left: ACTION.TRUCK,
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
        </Center>
      </Canvas>
      <div>
        {currImg && <ImageSidePanel image={currImg} currentUser={currentUser} isEditing={isEditing} />}
        <div className="justify-end" style={{position:'absolute', bottom:0, right:0, zIndex:10}}>
          <button className="zoom-button" onClick={() => {cameraControlRef.current.zoom(1, true)}}>+</button>
          <button className="zoom-button" onClick={() => cameraControlRef.current.zoom(-1, true)}>-</button>
        </div>
      </div>
    </div>
  );
}