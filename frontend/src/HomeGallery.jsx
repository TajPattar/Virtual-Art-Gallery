import { Canvas } from "@react-three/fiber";
import { CameraControls, Center, DragControls, Image, CameraControlsImpl, useCursor } from "@react-three/drei";
import { useState, useRef } from "react";
import { Link } from "react-router-dom";

import { useAppSelector } from "./app/hooks";
import { selectAllImages } from "./features/userImages/imagesslice";
import ImageDetail from "./components/ImageDetail"

const { ACTION } = CameraControlsImpl;

function GalleryImage({ position, size, image, handleClick }) {
  const [hovered, setHovered] = useState(false);

  function handleImageClick() {
    handleClick(image)
  }

  // ref: https://codesandbox.io/p/sandbox/btsbj?file=%2Fsrc%2Fstyles.css%3A10%2C13 
  // Feed hover state into useCursor, which sets document.body.style.cursor to pointer|auto
  // use e.stop propogation so that remain "hovered" when hovering overlapping objects
  useCursor(hovered)

  // drag controls: to not let it interfere with camera controls, set camera controls to default!
  // also interesting property of stacking images if dragging one on top of another (?)
  // pivot controls: look interesting for 3d stuff, also has built in rotation
  return (
    <>
      <DragControls>
        <Image url={image.imageUrl}  position={position}
        onClick={handleImageClick}
        onPointerOver={(e) => (e.stopPropagation(), setHovered(true))}
        onPointerOut={(e) => setHovered(false)}
        >
          <planeGeometry args={size} />
        </Image>
      </DragControls>
    </>
  );
}

export default function HomeGallery() {
  const [pos, setPos] = useState([0, 0, 0]);
  const [currImg, setCurrImg] = useState(null)
  const images = useAppSelector(selectAllImages)

  function handleClick(image) {
    setCurrImg(image)
    // setPos(position)
  }

  // this just puts them in a line for now
  let start = 10
  const renderedImages = images.map(img => {
    start += 10
    return (
    <GalleryImage
      position={[start, 0, 0]}
      size={[10, 10]}
      image={img}
      handleClick={handleClick}
      key={img.id}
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
      style={{minHeight:'100vh', background: '#272730'}}
      onPointerMissed={() => {setCurrImg(null)}}> 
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
          {currImg && 
            <>
            {/* <mesh position={pos}>
              <planeGeometry args={[13,13]} />
              <meshStandardMaterial/>
            </mesh> */}
            </>
          }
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
          <p class="text-center">Go to Image Page</p></Link>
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