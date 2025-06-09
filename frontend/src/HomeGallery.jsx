import { Canvas, useThree } from "@react-three/fiber";
import { CameraControls, Center, DragControls, Image, CameraControlsImpl, useCursor, Line } from "@react-three/drei";
import { useState, useRef, useImperativeHandle, useEffect } from "react";
import { Link } from "react-router-dom";
import * as THREE from "three"

import { useAppSelector } from "./app/hooks";
import { selectAllImages } from "./features/userImages/imagesslice";
import ImageDetail from "./components/ImageDetail"

const { ACTION } = CameraControlsImpl;

// cursor styles: https://developer.mozilla.org/en-US/docs/Web/CSS/cursor 
function BoxPoint({pos, visible, style, ref, handleResizeStart, handleResizeEnd}) {
  const [hovered, setHovered] = useState(false);
  const [drag, setDrag] = useState(false)

  const defaultControls = useThree(
    (state) => state.controls,
  );

  function handleDragStart() {
    setDrag(true)
    defaultControls.enabled = false
    handleResizeStart()
  }

  function handleDragEnd() {
    setDrag(false)
    defaultControls.enabled = true
    handleResizeEnd()
  }

  useCursor(hovered, style, 'auto')
  return (
    <mesh position={pos} 
        onPointerOver={(e) => {
          if (visible) {
              (e.stopPropagation(), setHovered(true))
          }
        }}
        onPointerOut={(e) => {setHovered(false)
          handleDragEnd()}}
        visible={visible}
        ref={ref}
        onPointerDown={handleDragStart}
        onPointerUp={handleDragEnd}
    >
      <planeGeometry size={[0.25,0.25]} />
      <meshBasicMaterial color={"#23aaff"} />
    </mesh>
  )
}

// ref for drawing a box: https://stackoverflow.com/questions/68061538/difficulty-creating-basic-line-react-three-fiber-and-typescript 
function GalleryImage({ position, size, image, handleClick, ref, handleDragStart, handleDragEnd, startPos }) {
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false)
  const [resizing, setResizing] = useState(false)
  const [oppositeCorner, setOppositeCorner] = useState(null)
  const worldPosition = new THREE.Vector3();
  const borderWorldPosition = new THREE.Vector3();

  // move image latently into the right spot
  // this is because I want to keep (local) position = 0
  // so that box scales well with it
  useEffect(() => {
    // move image
    imageRef.current.translateX(startPos[0])
    // move corner boxes
    positionCornerBoxes()
  }, []); // empty here will make it only run once (tho it runs twice in dev)

  // ref for position: https://discourse.threejs.org/t/get-object-position-in-a-three-js-scene-dynamically/9178 
  // note that object.position is always relative
  // store world position in worldPosition
  function handleImageClick() {
    handleClick(image)
    setClicked(true)
  }

  // why is moving a box so cumbersome??
  // note that position.set() is inaccurate, b/c those are LOCAL positions
  function repositionBox(ref, pos) {
    const boxPos = new THREE.Vector3();
    ref.current.getWorldPosition(boxPos)
    const xDiff = pos[0] - boxPos.x
    const yDiff = pos[1] - boxPos.y
    ref.current.translateX(xDiff)
    ref.current.translateY(yDiff)
  }

  // can't directly disable drag controls
  // but CAN pass true/false as props to autoMatrixUpdate
  function handleResizeStart(corner) {
    setOppositeCorner(corner)
    handleDragStart()
    setResizing(true)
  }

  function handleResizeEnd() {
    setOppositeCorner(null)
    handleDragEnd()
    setResizing(false)

    // need to update bounding sphere as well for collision detection
    const vertices = imageRef.current.geometry.attributes.position.array
    const width = (Math.abs(vertices[0]) + Math.abs(vertices[9]))
    const height = (Math.abs(vertices[0+1]) + Math.abs(vertices[9+1]))
    imageRef.current.geometry.boundingSphere.radius = Math.max(width, height)

    // lazy - can't figure out how to change Line2 vertex positions
    // so I'll just scale and translate at the end
    borderRef.current.scale.set(width/size[0], height/size[1])

    const imagePos = imageRef.current.getWorldPosition(worldPosition)
    borderRef.current.getWorldPosition(borderWorldPosition)
    borderRef.current.translateX(borderWorldPosition.x - imagePos.x)
    borderRef.current.translateY(borderWorldPosition.y - imagePos.y)

    // also readjust boxes
    const xOff = width/2
    const yOff = height/2
    const bottomLeft = [imagePos.x-xOff, imagePos.y - yOff, 10]
    const bottomRight = [imagePos.x+xOff, imagePos.y-yOff, 10]
    const topRight = [imagePos.x+xOff, imagePos.y+yOff, 10]
    const topLeft = [imagePos.x-xOff, imagePos.y+yOff, 10]

    repositionBox(bottomLeftRef, bottomLeft)
    repositionBox(bottomRightRef, bottomRight)
    repositionBox(topRightRef, topRight)
    repositionBox(topLeftRef, topLeft)
  }

  function positionCornerBoxes() {
    const scale = imageRef.current.scale
    const imagePos = imageRef.current.getWorldPosition(worldPosition)
    const xOff = size[0] * scale.x /2
    const yOff = size[1] * scale.y /2
    const bottomLeft = [imagePos.x-xOff, imagePos.y - yOff, 10]
    const bottomRight = [imagePos.x+xOff, imagePos.y-yOff, 10]
    const topRight = [imagePos.x+xOff, imagePos.y+yOff, 10]
    const topLeft = [imagePos.x-xOff, imagePos.y+yOff, 10]

    repositionBox(bottomLeftRef, bottomLeft)
    repositionBox(bottomRightRef, bottomRight)
    repositionBox(topRightRef, topRight)
    repositionBox(topLeftRef, topLeft)
  }

  function handleResize(mousePos) {
    if(!oppositeCorner) return
    // instead of scaling the image, move the corners to the current mouse position
    const vertices = imageRef.current.geometry.attributes.position.array

    // calculate difference between corner position and mouse position
    imageRef.current.getWorldPosition(worldPosition)
    const diffX = mousePos.x - worldPosition.x
    const diffY = mousePos.y - worldPosition.y

    // figure out which corner and how to change
    // this is how box is constructed:
    // [top left, top right, bottom left, bottom right]
    // there should be a better way to manage this...
    switch (oppositeCorner) {
      case 'topRight':
        // update vertex positions of corners
        vertices[3] = vertices[9] = diffX
        vertices[3+1] = vertices[0+1] = diffY
        break;
      case 'topLeft': // control top left and bottom left
        vertices[0] = vertices[6] = diffX
        vertices[0+1] = vertices[3+1] = diffY
        break;
      case 'bottomRight':
        vertices[9] = vertices[3] = diffX
        vertices[9+1] = vertices[6+1] = diffY
        break;
      case 'bottomLeft':
        vertices[6] = vertices[0] = diffX
        vertices[6+1] = vertices[9+1] = diffY
        break;
      default:
        console.log('nada')
        // nothing
        return
    }

    // this lets three know the positions have been changed, need to update them
    imageRef.current.geometry.attributes.position.needsUpdate = true
  }

  useImperativeHandle(ref, () => ({ handleResize }));

  const imageRef = useRef()
  const borderRef = useRef()

  // surely there's a better way to handle the corners
  const topLeftRef = useRef()
  const topRightRef = useRef()
  const bottomLeftRef = useRef()
  const bottomRightRef = useRef()

  // ref: https://codesandbox.io/p/sandbox/btsbj?file=%2Fsrc%2Fstyles.css%3A10%2C13 
  // Feed hover state into useCursor, which sets document.body.style.cursor to pointer|auto
  // use e.stop propogation so that remain "hovered" when hovering overlapping objects
  useCursor(hovered)

  const bottomLeft = [position[0]-size[0]/2, position[1]-size[1]/2, 10]
  const bottomRight = [position[0]+size[0]/2, position[1]-size[1]/2, 10]
  const topRight = [position[0]+size[0]/2, position[1]+size[1]/2, 10]
  const topLeft = [position[0]-size[0]/2, position[1]+size[1]/2, 10]

  const points = [bottomLeft,bottomRight, topRight,topLeft,bottomLeft]

  // drag controls: to not let it interfere with camera controls, set camera controls to default!
  // also interesting property of stacking images if dragging one on top of another (?)
  // pivot controls: look interesting for 3d stuff, also has built in rotation
  return (
    <>
      <DragControls autoTransform={!resizing}>
        <Image url={image.imageUrl}  position={position}
          onClick={handleImageClick}
          onPointerMissed={(e) => e.type === 'click' && (setClicked(false))}
          onPointerOver={(e) => (e.stopPropagation(), setHovered(true))}
          onPointerOut={(e) => setHovered(false)}
          ref={imageRef}
        >
        <Line
          ref={borderRef}
          points={points}
          visible={clicked}                      
          color={"#23aaff"}       // Default
          lineWidth={1}           // In pixels (default)
        />
          <planeGeometry args={size} />
        </Image>
        <BoxPoint ref={topLeftRef} pos={topLeft} visible={clicked && !resizing}
        style="nwse-resize" handleDrag={handleResize} handleResizeStart={() => handleResizeStart('topLeft')} handleResizeEnd={handleResizeEnd}/>
        <BoxPoint ref={bottomRightRef} pos={bottomRight} visible={clicked && !resizing} 
        style="nwse-resize" handleDrag={handleResize} handleResizeStart={() => handleResizeStart('bottomRight')} handleResizeEnd={handleResizeEnd}/>
        <BoxPoint ref={topRightRef} pos={topRight} visible={clicked && !resizing} 
        style="nesw-resize" handleDrag={handleResize} handleResizeStart={() => handleResizeStart('topRight')} handleResizeEnd={handleResizeEnd}/>
        <BoxPoint ref={bottomLeftRef} pos={bottomLeft} visible={clicked && !resizing} 
        style="nesw-resize" handleDrag={handleResize} handleResizeStart={() => handleResizeStart('bottomLeft')} handleResizeEnd={handleResizeEnd}/>
      </DragControls>
    </>
  );
}

export default function HomeGallery() {
  const [currImg, setCurrImg] = useState(null)
  const [dragging, setDragging] = useState(false)
  const images = useAppSelector(selectAllImages)
  const vector = new THREE.Vector3();

  // better to handle this per image for dragging, after all
  function handleClick(image) {
    setCurrImg(image)
  }

  function handleResizeStart() {
    setDragging(true)
  }

  function handleResizeEnd() {
    setDragging(false)
  }

  function handleMouseMove(event) {
    if (currImg && dragging) {
      const index = images.findIndex(img => img.id === currImg.id)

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

  // ref for refs: https://mattclaffey.medium.com/adding-react-refs-to-an-array-of-items-96e9a12ab40c 
  const imageRefs = useRef(new Array(images.length))

  let start = 0
  const renderedImages = images.map((img, index) => {
    start += 10
    return (
    <GalleryImage
      position={[0, 0, 0]}
      size={[10, 10]}
      image={img}
      handleClick={handleClick}
      key={index}
      handleDragStart={handleResizeStart}
      handleDragEnd={handleResizeEnd}
      startPos={[start, 0, 0]}
      ref = {(e) => imageRefs.current.splice (index, 1, e)}
    />
    )
  })

  const cameraControlRef = useRef()

  // side panel ref: https://www.w3schools.com/howto/tryit.asp?filename=tryhow_js_sidenav
  // notes about CameraControls:
  // - dolly doesn't seem to work as well for 2d (unlike orbitcontrols), replaced dolly controls with zoom
  // - but there's a much more direct way of controlling zoom than orbitcontrols, which is nice
  return (
    <div className="">
      <Canvas orthographic camera={{ zoom: 10, position: [0,0,100] }} 
      style={{height:'100vh', background: '#272730'}}
      onPointerMissed={() => {setCurrImg(null)}}
      onMouseMove={(e) => handleMouseMove(e)}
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
          {/* <ambientLight /> */}
        </Center>
      </Canvas>
            <div>
      <div className="sidenav" style={{width:(currImg? '25%':0)}}>
        {currImg && 
        <div className="sidenavBody">
          <img src={currImg.imageUrl} style={{width:'100%', objectFit:'scale-down'}}/>
          <ImageDetail 
            image={currImg} 
            isAuthenticated={true}
            isImageOwner={false}
            imageId={currImg.id}
          />
          <Link to={`/images/${currImg.id}`} className='m-2'>
          <p className="text-center">Go to Image Page</p></Link>
        </div>
        }
      </div>
      <div className="justify-end" style={{position:'absolute', bottom:0, right:0, zIndex:10}}>
        <button className="zoom-button" onClick={() => {cameraControlRef.current.zoom(1, true)}}>+</button>
        <button className="zoom-button" onClick={() => cameraControlRef.current.zoom(-1, true)}>-</button>
      </div>
      </div>
    </div>
  );
}