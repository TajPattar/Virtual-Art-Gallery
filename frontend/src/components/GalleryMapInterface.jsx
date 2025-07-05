import { Canvas, useThree } from "@react-three/fiber";
import { CameraControls, Center, CameraControlsImpl, Stars } from "@react-three/drei";
import { useState, useRef, useImperativeHandle, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import * as THREE from "three";
import { Button } from "react-bootstrap";

//import { useAppDispatch } from "../app/hooks";
import { ImageSidePanel } from "./sidePanel/ImageSidePanel";
import { GalleryImage } from "./GalleryImage";
//import { updateGalleryImages, updateGalleryBg } from "@/features/userGalleries/galleriesSlice";
import UserLabel from "./UserLabel";
import BackButton from "./BackButton";
import { toStaticUrl } from "@/api/urls";

import { useUpdateGalleryDetailsMutation } from "@/features/userGalleries/galleriesAPI";
import { BasicConfirm } from "./BasicConfirm";

const { ACTION } = CameraControlsImpl;

//   const SceneController = ({ref, bgImg, rows, cols}) => {
//     const { scene } = useThree()
    
//     useEffect(() => {
//       updateSceneBg(bgImg, rows, cols) 
//     }, []);

//     function updateSceneBg(bgImg, rows, cols) {
//       const texture = new THREE.TextureLoader().load( bgImg );
//       texture.wrapS = THREE.RepeatWrapping;
//       texture.wrapT = THREE.RepeatWrapping;
//       texture.repeat.set( rows, cols ); // num rows, num columns
//       texture.colorSpace = THREE.SRGBColorSpace;
//       scene.background = texture
//     }

//     useImperativeHandle(ref, () => ({ updateSceneBg }));

//     return (
//       <>
//       </>
//     )
//   }

// export const GalleryMapInterface = ({ currentUser, isEditing, gallery }) => {
//   const [images, setImages] = useState(gallery.images)
//   const [currImgId, setCurrImgId] = useState(null)
//   const [dragging, setDragging] = useState(0)

//   // gallery cosmetics
//   const [color, setColor] = useState(gallery.bgColor)
//   const [stars, setStars] = useState(gallery.bgEffects.stars)
//   const [rows, setRows] = useState(gallery.bgRepeatRows)
//   const [cols, setCols] = useState(gallery.bgRepeatColumns)
//   const [bgImg, setBgImg] = useState(gallery.bgImage)

//   const dispatch = useAppDispatch()
//   const navigate = useNavigate()
//   const from = useLocation().state?.from

//   const vector = new THREE.Vector3();

//   // better to handle this per image for dragging, after all
//   function handleClick(image) {
//     setCurrImgId(image)
//   }

//   function handleResizeStart(mode) {
//     setDragging(mode)
//   }

//   // note: faster to report resize end on mouse up here
//   // than waiting for it to propogate from children ->
//   // which causes delays and still resizes AFTER letting go!
//   function handleResizeEnd() {
//     if (currImgId && dragging) {
//       const index = images.findIndex(img => img.id === currImgId)
//       transformEndRefs.current[index].handleResizeEnd(dragging)
//     }
//     setDragging(0)
//   }

//   function handleMouseMove(event) {
//     if (currImgId && dragging) {
//       const index = images.findIndex(img => img.id === currImgId)

//       // ref to transform mouse pos: https://stackoverflow.com/questions/13055214/mouse-canvas-x-y-to-three-js-world-x-y-z
//       const camera = cameraControlRef.current._camera
//       vector.set(
//         (event.clientX / window.innerWidth) * 2 - 1,
//         - (event.clientY / window.innerHeight) * 2 + 1,
//         0,
//       );
//       vector.unproject(camera);
//       transformRefs.current[index].handleResize(vector)
//     }
//   }

//   // doesn't actually remove from gallery
//   // changes only applied on save
//   function handleRemove() {
//     let newImages = []
//     for (let i = 0; i < images.length; i++) {
//       newImages.push(imageRefs.current[i].getImageDetails())
//       newImages[i].id = images[i].id
//     }
//     newImages.splice(images.findIndex(img => img.id === currImgId), 1)
//     setImages([...newImages])
//     console.log(images)
//     setCurrImgId(null)
//   }

//   function saveGallery() {
//     let newImages = []
//     for (let i = 0; i < images.length; i++) {
//       newImages.push(imageRefs.current[i].getImageDetails())
//       newImages[i].id = images[i].id
//     }
//     dispatch(updateGalleryImages({ galleryId: gallery.id, images: newImages }))
//     dispatch(updateGalleryBg({ galleryId: gallery.id, color: color, bgEffects: {stars: stars}, bgTexture: bgImg, bgRows: rows, bgCols: cols }))
//     navigate(`/galleries/${gallery.id}`, { replace: true, state: { from } })
//   }

//   function changeBgColor(newColor) {
//     setColor(newColor)
//   }

//   function toggleStars() {
//     setStars(!stars)
//   }

//   function changeBgImg(img) {
//     setBgImg(img)
//     sceneControlRef.current.updateSceneBg(img, rows, cols)
//   }

//   function changeNumRows(rows) {
//     setRows(rows)
//     sceneControlRef.current.updateSceneBg(bgImg, rows, cols)
//   }

//   function changeNumCols(cols) {
//     setCols(cols)
//     sceneControlRef.current.updateSceneBg(bgImg, rows, cols)
//   }

//   // ref for refs: https://mattclaffey.medium.com/adding-react-refs-to-an-array-of-items-96e9a12ab40c
//   const imageRefs = useRef(new Array(images.length))
//   const transformEndRefs = useRef(new Array(images.length))
//   const transformRefs = useRef(new Array(images.length))
//   const cameraControlRef = useRef()
//   const sceneControlRef = useRef()

//   // minor problem: Image has autocover, so images will be cropped if wrong scale as opposed to warp
//   // change to normal mesh or latently adjust scale?
//   const renderedImages = images.map((img, index) => {
//     return (
//       <GalleryImage
//         position={[img.positionX, img.positionY, 0]}
//         size={[img.width, img.height]}
//         image={img.id}
//         handleClick={() => handleClick(img.id)}
//         key={img.id}
//         handleDragStart={handleResizeStart}
//         ref={(e) => transformRefs.current.splice(index, 1, e)}
//         resizeEndRef={(e) => transformEndRefs.current.splice(index, 1, e)}
//         isEditing={isEditing}
//         rotation={img.rotation}
//         imageDetailsRef={(e) => imageRefs.current.splice(index, 1, e)}
//       />
//     )
//   })

//   // notes about CameraControls:
//   // - dolly doesn't seem to work as well for 2d (unlike orbitcontrols), replaced dolly controls with zoom
//   // - but there's a much more direct way of controlling zoom than orbitcontrols, which is nice
//   return (
//     <>
//       <div className="">
//         <div className="d-flex px-3" style={{position:'absolute', zIndex:1}}>
//           {gallery.id !== 0 &&<BackButton />}
//           <h1 className="text-light">{gallery.name}</h1>
//           &nbsp; &nbsp;
//           {gallery.id !== 0 && <UserLabel userId={gallery.posterId} />}
//         </div>
//       </div>
//       <div className="box" style={{ height: '100vh' }}>
//         <Canvas orthographic camera={{ zoom: 10, position: [0, 0, 100] }}
//           style={{ background: color }}
//           onPointerMissed={() => { setCurrImgId(null) }}
//           onMouseMove={(e) => handleMouseMove(e)}
//           onPointerUp={handleResizeEnd}
//         >
//           {stars && <Stars radius={1} depth={50} count={500} factor={1} saturation={0} fade speed={1} />}
//           <SceneController ref={sceneControlRef}
//             bgImg={bgImg}
//             rows={rows}
//             cols={cols}
//           />
//           <Center>
//             {renderedImages}
//             <CameraControls
//               makeDefault
//               ref={cameraControlRef}
//               mouseButtons={
//                 {
//                   left: ACTION.TRUCK,
//                   middle: ACTION.ZOOM,
//                   right: ACTION.TRUCK,
//                   wheel: ACTION.ZOOM,
//                 }}
//               touches={{
//                 one: ACTION.TOUCH_TRUCK,
//                 two: ACTION.TOUCH_ZOOM_TRUCK,
//                 three: ACTION.TOUCH_ZOOM_TRUCK,
//               }}
//             />
//           </Center>
//         </Canvas>
//       </div>
//         <div>
//           <ImageSidePanel imageId={currImgId} currentUser={currentUser} gallery={gallery} handleBgColor={changeBgColor}
//             isEditing={isEditing} handleRemove={handleRemove} handleSave={saveGallery} handleBgEffects={toggleStars}
//             handleBgImg={changeBgImg} handleNumRows={changeNumRows} handleNumCols={changeNumCols}/>
//           <div className="justify-end py-3" style={{ position: 'fixed', bottom: 0, right: 0, zIndex: 10 }}>
//             <button className="btn btn-primary tw:inline-flex tw:h-10 tw:w-10 tw:items-center tw:justify-center tw:rounded-full" onClick={() => cameraControlRef.current.zoom(-1, true)}>
//               <span className="tw:text-2xl tw:-translate-y-0.5">-</span>
//             </button>
//             &nbsp;
//            <button className="btn btn-primary tw:inline-flex tw:h-10 tw:w-10 tw:items-center tw:justify-center tw:rounded-full me-3" onClick={() => { cameraControlRef.current.zoom(1, true) }}>
//               <span className="tw:text-2xl tw:-translate-y-0.5">+</span>
//             </button>
//           </div>
//         </div>
//     </>
//   );
// }

export const GalleryMapInterface = ({ currentUser, isEditing, gallery }) => {
  const [images, setImages] = useState(gallery.images)
  const [currImgId, setCurrImgId] = useState(null)
  const [dragging, setDragging] = useState(0)
  const [visible, setVisible] = useState(false);

  // gallery cosmetics
  const [color, setColor] = useState(gallery.backgroundColor)
  const [stars, setStars] = useState(gallery.backgroundEffects.stars)
  const [rows, setRows] = useState(gallery.backgroundImageRows)
  const [cols, setCols] = useState(gallery.backgroundImageCols)
  const [bgImg, setBgImg] = useState(gallery.backgroundImage)
  const [lightingColor, setLightingColor] = useState(gallery.lightingColor)
  const [lightingIntensity, setLightingIntensity] = useState(gallery.lightingIntensity)

  const [updateGallery, { isLoading: isSaving }] = useUpdateGalleryDetailsMutation();

 // const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const from = useLocation().state?.from

  const vector = new THREE.Vector3();

  // better to handle this per image for dragging, after all
  function handleClick(image) {
    setCurrImgId(image)
    setVisible(true)
  }

  function handleResizeStart(mode) {
    setDragging(mode)
  }

  // note: faster to report resize end on mouse up here
  // than waiting for it to propogate from children ->
  // which causes delays and still resizes AFTER letting go!
  function handleResizeEnd() {
    if (currImgId && dragging) {
      const index = images.findIndex(img => img.imageId._id === currImgId)
      transformEndRefs.current[index].handleResizeEnd(dragging)
    }
    setDragging(0)
  }

  function handleMouseMove(event) {
    if (currImgId && dragging) {
      const index = images.findIndex(img => img.imageId._id === currImgId)
      clientToCanvasCoord(event)
      transformRefs.current[index].handleResize(vector)
    }
  }

  // side effect: vector will be set to mouse event coord projected onto canvas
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

  // doesn't actually remove from gallery
  function handleRemove() {
    let newImages = images.slice()
    newImages.splice(images.findIndex(img => img.imageId._id === currImgId), 1)
    setImages([...newImages])
    setCurrImgId(null)
    setVisible(false)
  }

  // changes to gallery only applied on save
  // function saveGallery() {
  //   let newImages = []
  //   for (let i = 0; i < images.length; i++) {
  //     newImages.push(imageRefs.current[i].getImageDetails())
  //     newImages[i].id = images[i].id
  //   }
  //   dispatch(updateGalleryImages({ galleryId: gallery.id, images: newImages }))
  //   dispatch(updateGalleryBg({ galleryId: gallery.id, color: color, bgEffects: {stars: stars}, bgTexture: bgImg, bgRows: rows, bgCols: cols, 
  //     lightingColor: lightingColor, lightingIntensity: lightingIntensity }))
  //   navigate(`/galleries/${gallery.id}`, { replace: true, state: { from } })
  // }

  async function saveGallery() {
    let newImages = [];
    for (let i = 0; i < images.length; i++) {
      newImages.push(images[i]);
    }

    const galleryChanges = {
      images: newImages,
      backgroundColor: color,
      backgroundEffects: { stars: stars },
      backgroundImage: bgImg,
      backgroundImageRows: rows,
      backgroundImageCols: cols,
      lightingColor: lightingColor,
      lightingIntensity: lightingIntensity
    };

    try {

      await updateGallery({ galleryId: gallery._id, changes: galleryChanges }).unwrap();

      navigate(`/galleries/${gallery._id}`, { replace: true, state: { from } });
    } catch (err) {
      console.error("Failed to save gallery changes:", err);
    }
  }

  function changeBgColor(newColor) {
    setColor(newColor)
  }

  function toggleStars() {
    setStars(!stars)
  }

  function changeBgImg(img) {
    setBgImg(img)
    sceneControlRef.current.updateSceneBg(img, rows, cols)
  }

  function changeNumRows(rows) {
    setRows(rows)
    sceneControlRef.current.updateSceneBg(bgImg, rows, cols)
  }

  function changeNumCols(cols) {
    setCols(cols)
    sceneControlRef.current.updateSceneBg(bgImg, rows, cols)
  }

  function handleSidePanel() {
    setVisible(!visible)
  }

  function handleLighting(color, intensity) {
    setLightingColor(color)
    setLightingIntensity(intensity)
  }

  // ref: https://stackblitz.com/edit/js-q39ien?file=index.js
  // ref: https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API 
  function addNewImage(event) {
    const imageId = event.dataTransfer.getData("text/plain");
    // make sure we don't already have this image; can consider allowing dupes?
    if (!images.find(img => img.imageId._id == imageId)) {
      console.log("adding new image: " + imageId)
      clientToCanvasCoord(event)
      let newImages = images.slice()
      console.log(event)
      newImages.push({
          imageId: imageId,
          rotation: 0,
          positionX: vector.x,
          positionY: vector.y,
          width: 10,
          height: 10
      })
      setImages(newImages)
    } else {
      console.log("already have image " + imageId + " in the gallery.")
    }
  }

  function handleNextImage(index) {
    const currIndex = images.findIndex(img => img.imageId._id === currImgId)
    // clamp ref: https://www.omarileon.me/blog/javascript-clamp
    const newIndex = Math.min(Math.max(currIndex + index, 0), images.length - 1);
    setCurrImgId(images[newIndex].imageId)
    const details = imageRefs.current[newIndex].getImageDetails()
    cameraControlRef.current._targetEnd = new THREE.Vector3(details.positionX, details.positionY,0)
  }

  // ref for refs: https://mattclaffey.medium.com/adding-react-refs-to-an-array-of-items-96e9a12ab40c
  const imageRefs = useRef(new Array(images.length))
  const transformEndRefs = useRef(new Array(images.length))
  const transformRefs = useRef(new Array(images.length))
  const cameraControlRef = useRef()
  const sceneControlRef = useRef()

  const renderedImages = images.map((img, index) => {
    console.log(img)
    return (
      <GalleryImage
        position={[img.positionX, img.positionY, 0]}
        size={[img.width, img.height]}
        imageUrl={toStaticUrl(img.imageId.imageUrl)}
        handleClick={() => handleClick(img.imageId._id)}
        key={img.imageId._id}
        handleDragStart={handleResizeStart}
        ref={(e) => transformRefs.current.splice(index, 1, e)}
        resizeEndRef={(e) => transformEndRefs.current.splice(index, 1, e)}
        isEditing={isEditing}
        rotation={img.rotation}
        imageDetailsRef={(e) => imageRefs.current.splice(index, 1, e)}
      />
    )
  })

  // notes about CameraControls:
  // - dolly doesn't seem to work as well for 2d (unlike orbitcontrols), replaced dolly controls with zoom
  // - but there's a much more direct way of controlling zoom than orbitcontrols, which is nice
  return (
    <>
      <div className="">
        <div className="d-flex px-3" style={{position:'absolute', zIndex:1}}>
          {gallery._id &&<BackButton />}
          <h1 className="text-light">{gallery.name}</h1>
          &nbsp; &nbsp;
          {gallery._id && <UserLabel userId={gallery.posterId} />}
        </div>
        { isEditing &&
        <div className="d-flex p-3" style={{position:'absolute', zIndex:1, right:0}}>
            <BasicConfirm
                title="Save & Exit"
                body="Save changes made to gallery? You will be sent back to the Gallery Details Page afterwards."
                disabled={false}
                handleConfirm={saveGallery}
            />
            &nbsp; &nbsp;
            <Button onClick={handleSidePanel}>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-gear" viewBox="0 0 16 16">
                <path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492M5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0"/>
                <path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52zm-2.633.283c.246-.835 1.428-.835 1.674 0l.094.319a1.873 1.873 0 0 0 2.693 1.115l.291-.16c.764-.415 1.6.42 1.184 1.185l-.159.292a1.873 1.873 0 0 0 1.116 2.692l.318.094c.835.246.835 1.428 0 1.674l-.319.094a1.873 1.873 0 0 0-1.115 2.693l.16.291c.415.764-.42 1.6-1.185 1.184l-.291-.159a1.873 1.873 0 0 0-2.693 1.116l-.094.318c-.246.835-1.428.835-1.674 0l-.094-.319a1.873 1.873 0 0 0-2.692-1.115l-.292.16c-.764.415-1.6-.42-1.184-1.185l.159-.291A1.873 1.873 0 0 0 1.945 8.93l-.319-.094c-.835-.246-.835-1.428 0-1.674l.319-.094A1.873 1.873 0 0 0 3.06 4.377l-.16-.292c-.415-.764.42-1.6 1.185-1.184l.292.159a1.873 1.873 0 0 0 2.692-1.115z"/>
              </svg>
            </Button>
        </div>
        } 
      </div>
      <div className="box" style={{ height: '100vh' }}>
        <Canvas orthographic camera={{ zoom: 10, position: [0, 0, 100] }}
          style={{ background: color }}
          onPointerMissed={() => { setCurrImgId(null), setVisible(false) }}
          onMouseMove={(e) => handleMouseMove(e)}
          onPointerUp={handleResizeEnd}
          onDragEnter={(e) => e.preventDefault()}
          onDrop={(e) => addNewImage(e)}
          onDragOver={(e) => e.preventDefault()}
        >
          {stars && <Stars radius={1} depth={50} count={500} factor={1} saturation={0} fade speed={1} />}
          <SceneController ref={sceneControlRef}
            bgImg={bgImg}
            rows={rows}
            cols={cols}
          />
          <Center>
            <ambientLight intensity={lightingIntensity} color={lightingColor}/>
            {renderedImages}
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
          </Center>
        </Canvas>
      </div>
        <div>
          <ImageSidePanel imageId={currImgId} currentUser={currentUser} gallery={gallery} handlePanelVisible={handleSidePanel} visible={visible}
            isEditing={isEditing} handleBgColor={changeBgColor} handleRemove={handleRemove} handleBgEffects={toggleStars} handleLighting={handleLighting}
            handleBgImg={changeBgImg} handleNumRows={changeNumRows} handleNumCols={changeNumCols} handleNextImage={handleNextImage} />
          <div className="justify-end py-3" style={{ position: 'fixed', bottom: 0, right: 0, zIndex: 10 }}>
            <button className="btn btn-primary tw:inline-flex tw:h-10 tw:w-10 tw:items-center tw:justify-center tw:rounded-full me-2" onClick={() => cameraControlRef.current.zoom(-1, true)}>
              <span className="tw:text-2xl tw:-translate-y-0.5">-</span>
            </button>
            <button className="btn btn-primary tw:inline-flex tw:h-10 tw:w-10 tw:items-center tw:justify-center tw:rounded-full me-2" onClick={() => {
              cameraControlRef.current._targetEnd = new THREE.Vector3(0,0,0)
              cameraControlRef.current._zoomEnd = 10 // hard coded to be default = 10 for now
              }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-circle" viewBox="0 0 16 16">
                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16"/>
              </svg>
            </button>
           <button className="btn btn-primary tw:inline-flex tw:h-10 tw:w-10 tw:items-center tw:justify-center tw:rounded-full me-3" onClick={() => { cameraControlRef.current.zoom(1, true) }}>
              <span className="tw:text-2xl tw:-translate-y-0.5">+</span>
            </button>
          </div>
        </div>
    </>
  );
}
