import { Canvas, useThree } from "@react-three/fiber";
import { CameraControls, Center, CameraControlsImpl, Stars } from "@react-three/drei";
import { useState, useRef, useImperativeHandle, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import * as THREE from "three";

//import { useAppDispatch } from "../app/hooks";
import { ImageSidePanel } from "./ImageSidePanel";
import { GalleryImage } from "./GalleryImage";
//import { updateGalleryImages, updateGalleryBg } from "@/features/userGalleries/galleriesSlice";
import UserLabel from "./UserLabel";
import BackButton from "./BackButton";

import { useUpdateGalleryDetailsMutation } from "@/features/userGalleries/galleriesAPI";

const { ACTION } = CameraControlsImpl;

  const SceneController = ({ref, bgImg, rows, cols}) => {
    const { scene } = useThree()
    
    useEffect(() => {
      updateSceneBg(bgImg, rows, cols) 
    }, []);

    function updateSceneBg(bgImg, rows, cols) {
      const texture = new THREE.TextureLoader().load( bgImg );
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set( rows, cols ); // num rows, num columns
      texture.colorSpace = THREE.SRGBColorSpace;
      scene.background = texture
    }

    useImperativeHandle(ref, () => ({ updateSceneBg }));

    return (
      <>
      </>
    )
  }

export const GalleryMapInterface = ({ currentUser, isEditing, gallery }) => {
  const [images, setImages] = useState(gallery.images)
  const [currImgId, setCurrImgId] = useState(null)
  const [dragging, setDragging] = useState(0)

  // gallery cosmetics
  const [color, setColor] = useState(gallery.bgColor)
  const [stars, setStars] = useState(gallery.bgEffects.stars)
  const [rows, setRows] = useState(gallery.bgRepeatRows)
  const [cols, setCols] = useState(gallery.bgRepeatColumns)
  const [bgImg, setBgImg] = useState(gallery.bgImage)

  const [updateGallery, { isLoading: isSaving }] = useUpdateGalleryDetailsMutation();

 // const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const from = useLocation().state?.from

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
      transformEndRefs.current[index].handleResizeEnd(dragging)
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
      transformRefs.current[index].handleResize(vector)
    }
  }

  // doesn't actually remove from gallery
  // changes only applied on save
  function handleRemove() {
    let newImages = []
    for (let i = 0; i < images.length; i++) {
      newImages.push(imageRefs.current[i].getImageDetails())
      newImages[i].id = images[i].id
    }
    newImages.splice(images.findIndex(img => img.id === currImgId), 1)
    setImages([...newImages])
    console.log(images)
    setCurrImgId(null)
  }

/*  function saveGallery() {
    let newImages = []
    for (let i = 0; i < images.length; i++) {
      newImages.push(imageRefs.current[i].getImageDetails())
      newImages[i].id = images[i].id
    }
    dispatch(updateGalleryImages({ galleryId: gallery.id, images: newImages }))
    dispatch(updateGalleryBg({ galleryId: gallery.id, color: color, bgEffects: {stars: stars}, bgTexture: bgImg, bgRows: rows, bgCols: cols }))
    navigate(`/galleries/${gallery.id}`, { replace: true, state: { from } })
  }*/

  async function saveGallery() {
    let newImages = [];
    for (let i = 0; i < images.length; i++) {
      newImages.push(images[i]);
    }


    const galleryChanges = {
      images: newImages,
      backgroundColor: color,
      bgEffects: { stars: stars },
      backgroundImage: bgImg,
      bgRepeatRows: rows,
      bgRepeatColumns: cols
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

  // ref for refs: https://mattclaffey.medium.com/adding-react-refs-to-an-array-of-items-96e9a12ab40c
  const imageRefs = useRef(new Array(images.length))
  const transformEndRefs = useRef(new Array(images.length))
  const transformRefs = useRef(new Array(images.length))
  const cameraControlRef = useRef()
  const sceneControlRef = useRef()

  // minor problem: Image has autocover, so images will be cropped if wrong scale as opposed to warp
  // change to normal mesh or latently adjust scale?
  const renderedImages = images.map((img, index) => {
    return (
      <GalleryImage
        position={[img.positionX, img.positionY, 0]}
        size={[img.width, img.height]}
        image={img.id}
        handleClick={() => handleClick(img.id)}
        key={img.id}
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
          {gallery.id !== 0 &&<BackButton />}
          <h1 className="text-light">{gallery.name}</h1>
          &nbsp; &nbsp;
          {gallery.id !== 0 && <UserLabel userId={gallery.posterId} />}
        </div>
      </div>
      <div className="box" style={{ height: '100vh' }}>
        <Canvas orthographic camera={{ zoom: 10, position: [0, 0, 100] }}
          style={{ background: color }}
          onPointerMissed={() => { setCurrImgId(null) }}
          onMouseMove={(e) => handleMouseMove(e)}
          onPointerUp={handleResizeEnd}
        >
          {stars && <Stars radius={1} depth={50} count={500} factor={1} saturation={0} fade speed={1} />}
          <SceneController ref={sceneControlRef}
            bgImg={bgImg}
            rows={rows}
            cols={cols}
          />
          <Center>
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
          <ImageSidePanel imageId={currImgId} currentUser={currentUser} gallery={gallery} handleBgColor={changeBgColor}
            isEditing={isEditing} handleRemove={handleRemove} handleSave={saveGallery} handleBgEffects={toggleStars}
            handleBgImg={changeBgImg} handleNumRows={changeNumRows} handleNumCols={changeNumCols}/>
          <div className="justify-end py-3" style={{ position: 'fixed', bottom: 0, right: 0, zIndex: 10 }}>
            <button className="btn btn-primary tw:inline-flex tw:h-10 tw:w-10 tw:items-center tw:justify-center tw:rounded-full" onClick={() => cameraControlRef.current.zoom(-1, true)}>
              <span className="tw:text-2xl tw:-translate-y-0.5">-</span>
            </button>
            &nbsp;
           <button className="btn btn-primary tw:inline-flex tw:h-10 tw:w-10 tw:items-center tw:justify-center tw:rounded-full me-3" onClick={() => { cameraControlRef.current.zoom(1, true) }}>
              <span className="tw:text-2xl tw:-translate-y-0.5">+</span>
            </button>
          </div>
        </div>
    </>
  );
}
