import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { CameraControls, Center, DragControls, Image, CameraControlsImpl } from "@react-three/drei";
import { MOUSE, ColorManagement } from "three";
import { useState, useEffect, useRef, createRef } from "react";
import { useAppSelector } from "./app/hooks";
import { selectAllImages } from "./features/userImages/imagesslice";
import ImageDetail from "./components/ImageDetail"
import { Link } from "react-router-dom";

const { ACTION } = CameraControlsImpl;

function GalleryImage({ position, size, image, handleOnHover, handleOffHover, handleClick }) {
  const [hovered, set] = useState(false);
  const [clicked, setClicked] = useState(false);

  function handleImageClick() {
    handleClick(image)
  }

  return (
    <>
      <DragControls>
        <Image url={image.imageUrl}  position={position}
        onClick={handleImageClick}
        onPointerOver={() => {
          set(true)
          handleOnHover()
        }}
        onPointerOut={() => {
          set(false)
          handleOffHover()
        }}
        >
          <planeGeometry args={size} />
        </Image>
      </DragControls>
    </>
  );
}

export default function HomeGallery() {
  const [pos, setPos] = useState([0, 0, 0]);
  const [zoomIn, setZoomIn] = useState(null)
  const [zoomOut, setZoomOut] = useState(null)
  const [zoom, setZoom] = useState(10)
  const [dragging, setDragging] = useState(false);
  const [currImg, setCurrImg] = useState(null)
  ColorManagement.enabled = true; // supposed to convert rGB -> sRGB but not working??
  const images = useAppSelector(selectAllImages)

  // trying to change camera zoom without outside buttons
  // seems to kind of work? 
  // ref: https://r3f.docs.pmnd.rs/api/hooks 
  function ZoomHandler() {
    const state = useThree()
    // useEffect(() => {
    //     // const evt = new Event('wheel', {bubbles: true, cancelable: true});
    //     // evt.deltaY = -240;
    //     // state.canvas.dispatchEvent(evt);
    //     state.controls.dollyIn(zoomIn)
    // }, [zoomIn])
    // use frame renders every frame
  //   useFrame(({ camera }) => {
  //     state.controls.enabled = false
  //     camera.zoom = zoom
  //     state.controls.enabled = true
  // });
      useEffect(() => {
      // state.camera.
      // state.camera.zoom = zoom
      state.camera.position.x += 10
      // state.controls.enabled = true
    }, [zoomIn])

    // useFrame(({ canvas }) => {
    //   if (zoomIn) {
    //     const evt = new Event('wheel', {bubbles: true, cancelable: true});
    //     evt.deltaY = -240;
    //     canvas.dispatchEvent(evt);
    //     setZoomIn(null)
    //   }
    // })
  }

  // buggy implementation. need a global view of objects after all
  // (problems arise when things stacked on top of one another)
  function handleOnHover() {
    setDragging(true)
  }
  function handleOffHover() {
    setDragging(false)
  }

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
      handleOffHover={handleOffHover}
      handleOnHover={handleOnHover}
      handleClick={handleClick}
      key={img.id}
    />
    )
  })

  const cameraControlRef = useRef()

  // side panel ref: https://www.w3schools.com/howto/tryit.asp?filename=tryhow_js_sidenav
  return (
    <div className="">
      <Canvas orthographic camera={{ zoom: 10, position: [0,0,100] }} 
      style={{height:'450px',background: '#272730'}}
      onPointerMissed={() => {
        setCurrImg(null)
        // setDragging(false)
        }}> 
        <Center>
          {renderedImages}
          <CameraControls
            ref={cameraControlRef}
            // infinityDolly={true}
            mouseButtons={dragging? {left: ACTION.NONE} : {left: ACTION.TRUCK}}
            // mouseButtons={dragging? {LEFT:null} : {LEFT: MOUSE.PAN}}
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
        <ZoomHandler />
      </Canvas>
            <div>
      <div className="sidenav" style={{width:(currImg? 300:0)}}>
        {currImg && 
        <div className="sidenavBody">
          <img src={currImg.imageUrl} style={{width:300, objectFit:'scale-down'}}/>
          <ImageDetail 
            image={currImg} 
            isAuthenticated={true}
            isImageOwner={false}
            imageId={currImg.id}
          />
          <Link to={`/images/${currImg.id}`} className='m-2'>Go to Image Page</Link>
        </div>
        }
      </div>
      <div className="justify-end" style={{position:'absolute', bottom:0, right:0, zIndex:10}}>
        <button className="zoom-button" onClick={() => 
          {cameraControlRef.current.zoom(10, true)
            // console.log(cameraControlRef.current)
          }}>+</button>
        <button className="zoom-button" onClick={() => cameraControlRef.current.zoom(-10, true)}>-</button>
      </div>
      </div>
    </div>
  );
}