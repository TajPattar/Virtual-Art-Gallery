import { Canvas, useThree, useLoader } from "@react-three/fiber";
import { CameraControls, Center, CameraControlsImpl, Stars, PerformanceMonitor  } from "@react-three/drei";
import { useState, useRef, useImperativeHandle, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { RectAreaLightUniformsLib } from "three/examples/jsm/Addons.js";
import * as THREE from "three";
import { Button, OverlayTrigger, Tooltip, Badge } from "react-bootstrap";

import { ImageSidePanel } from "./sidePanel/ImageSidePanel";
import { GalleryImage } from "./GalleryImage";
import UserLabel from "./UserLabel";
import BackButton from "./buttons/BackButton";
import { TransformBox } from "@/api/constants";

import { useUpdateGalleryDetailsMutation } from "@/features/userGalleries/galleriesAPI";
import { BasicConfirm } from "./BasicConfirm";
import { useUserImagesContext } from "@/context/UserImagesContext";
import { useGetPositionsKmeansMutation, useGetPositionsThemesMutation } from "@/features/mapInterface/getPositionsApi";
import { toast } from "react-toastify";

import GalleryEditTour from "./tours/GalleryEditTour";
import { isUser } from "@/features/userImages/imagesTypes";
import { FilterOverlay } from "./FilterOverlay";
import { toStaticUrl } from '@/api/urls';

const { ACTION } = CameraControlsImpl;

const SceneController = ({ ref, bgImg, rows, cols, color }) => {
  const { scene } = useThree()

  useEffect(() => {
    updateSceneBg(bgImg, rows, cols, color)
  }, []);

  function updateSceneBg(bgImg, rows, cols, color) {
    const texture = new THREE.TextureLoader().load(bgImg);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(rows, cols); // num rows, num columns
    texture.colorSpace = THREE.SRGBColorSpace;
    scene.background = texture
    if (!bgImg && color) {
      scene.background = new THREE.Color(color)
    }
  }

  useImperativeHandle(ref, () => ({ updateSceneBg }));

  return (
    <>
    </>
  )
}

export const GalleryMapInterface = ({ currentUser, isEditing, gallery }) => {
  const [images, setImages] = useState(gallery.images)
  const { images: userImages } = useUserImagesContext()
  const [currImgId, setCurrImgId] = useState(null)
  const [currImgDetails, setCurrImgDetails] = useState(null)
  const [dragging, setDragging] = useState(TransformBox.COUNT)
  const [visible, setVisible] = useState(false);
  const [activePane, setActivePane] = useState('details'); // Track which pane to show
  const [isDirty, setIsDirty] = useState(false);
  const [openFilter, setOpenFilter] = useState(false)
  const filterButtonRef = useRef(null)
  const filterOverlayRef = useRef(null)
  const [filterTags, setFilterTags] = useState([])
  const [filterSearch, setFilterSearch] = useState("")  
  const [dpr, setDpr] = useState(1.5)

  const generateNewImagePositionsByKmeans = useRef(null);
  const generateNewImagePositionsByTheme = useRef(null);

  //https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener
  //https://www.geeksforgeeks.org/javascript/javascript-addeventlistener-with-examples/

  // Handle page refresh/close
  useEffect(() => {
    const handleBeforeUnload = (event) => {
      if (isDirty) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isDirty]);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = (event) => {
      if (isDirty) {
        const shouldLeave = window.confirm("You have unsaved changes that will be lost. Are you sure you want to leave?");
        if (!shouldLeave) {
          window.history.pushState(null, '', window.location.pathname);
        }
      }
    };
    
    window.addEventListener('popstate', handlePopState);
    window.history.pushState(null, '', window.location.pathname);
    
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [isDirty]);

  // If user navigates away from page while machine learning algorithm is running to generate new image metadata, close the loading toast and show a warning toast
    useEffect(() => {
        return () => {
            if (generateNewImagePositionsByKmeans.current) {
                toast.dismiss(generateNewImagePositionsByKmeans.current);
            }
            if (generateNewImagePositionsByTheme.current) {
                toast.dismiss(generateNewImagePositionsByTheme.current);
            }
            
            // Show single cancellation message
            if (generateNewImagePositionsByKmeans.current || generateNewImagePositionsByTheme.current) {
                toast("Generation cancelled as you exited the page", { type: "warning" });
            }
        };
    }, []);

  // Handle in-app navigation
  const handleNavigationConfirm = (path) => {
    if (isDirty) {
      if (window.confirm("You have unsaved changes that will be lost. Are you sure you want to leave?")) {
        navigate(path);
      }
    } else {
      navigate(path);
    }
  };

  // gallery cosmetics
  const [color, setColor] = useState(gallery.backgroundColor)
  const [stars, setStars] = useState(gallery.backgroundEffects.stars)
  const [rows, setRows] = useState(gallery.backgroundImageRows)
  const [cols, setCols] = useState(gallery.backgroundImageCols)
  const [bgImg, setBgImg] = useState(gallery.backgroundImage)
  const [bgFile, setBgFile] = useState(null);
  const [lightingColor, setLightingColor] = useState(gallery.lightingColor)
  const [lightingIntensity, setLightingIntensity] = useState(gallery.lightingIntensity)

  const [keepAspectRatio, setKeepAspectRatio] = useState(false)
  const [defaultKeepAspectRatio, setDefaultKeepAspectRatio] = useState(false)
  const originalBgImg = gallery.backgroundImage;

  const [updateGallery, { isLoading: isSaving }] = useUpdateGalleryDetailsMutation();
  const [getPositionsTheme, { isLoading: processingTheme }] = useGetPositionsThemesMutation();
  const [getPositionsKmeans, { isLoading: processingKmeans }] = useGetPositionsKmeansMutation();

  const navigate = useNavigate()
  const from = useLocation().state?.from
  const sidePanelScrollRef = useRef(null)
  const canvasRef = useRef()

  const vector = new THREE.Vector3();
  const cameraPositionDest = new THREE.Vector3();

  const filteredIndices = images
    .map((img, index) => index)
    .filter(index => {
      const img = images[index]
      const satisfiesTagFilter =
        filterTags.length === 0 ||
        filterTags.every(filterTag => img.imageId.tags.includes(filterTag))

      const satisfiesSearchFilter =
        filterSearch.trim() === "" ||
        img.imageId.title.toLowerCase().includes(filterSearch.trim().toLowerCase()) ||
        img.imageId.description.toLowerCase().includes(filterSearch.trim().toLowerCase())

      return satisfiesTagFilter && satisfiesSearchFilter
    })

  useEffect(() => {
    if (!currImgId) return

    const currIndex = images.findIndex(img => img.imageId._id === currImgId)

    if (currIndex >= 0 && !filteredIndices.includes(currIndex)) {
      imageRefs.current[currIndex]?.setActive(false)
      setCurrImgId(null)
      setCurrImgDetails(null)
      setVisible(false)
    }
  }, [filterTags, filterSearch, filteredIndices, currImgId, images])

  const handleTagClick = tag => {
    filterOverlayRef.current?.addTag(tag)
    setOpenFilter(true)
  }

  // better to handle this per image for dragging, after all
  function handleClick(image) {
    if (image === currImgId || !image) return
    setVisible(true)
    setActivePane('details')
    setCurrImgId(image)
    const index = images.findIndex(img => img.imageId._id === image)
    const details = imageRefs.current[index].getImageDetails()
    setCurrImgDetails({ ...details })
    moveCameraTo(details.positionX, details.positionY, 0)
  }

  function moveCameraTo(x, y, z) {
    cameraPositionDest.set(x, y, z)
    cameraControlRef.current._targetEnd = cameraPositionDest
  }

  function handleResizeStart(mode) {
    setDragging(mode)
  }

  // note: faster to report resize end on mouse up here
  // than waiting for it to propogate from children ->
  // which causes delays and still resizes AFTER letting go!
  function handleResizeEnd() {
    if (currImgId && dragging !== TransformBox.COUNT) {
      const index = images.findIndex(img => img.imageId._id === currImgId)
      imageRefs.current[index].handleResizeEnd(dragging)
    }
    setDragging(TransformBox.COUNT)
  }

  function handleMouseMove(event) {
    if (currImgId && dragging !== TransformBox.COUNT) {
      const index = images.findIndex(img => img.imageId._id === currImgId)
      clientToCanvasCoord(event)
      imageRefs.current[index].handleResize(vector, 
        defaultKeepAspectRatio ? !keepAspectRatio : keepAspectRatio) // invert controls if default is set alr
      setIsDirty(true);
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

  // doesn't actually remove from gallery (yet), changes will be applied on save
  function handleRemove() {
    const index = images.findIndex(img => img.imageId._id === currImgId)

    let newImages = images.slice()
    newImages.splice(index, 1)
    setImages([...newImages])
    setIsDirty(true);
    setCurrImgId(null)
    // setVisible(false) // closing the tab repeatedly is actually pretty annoying
  }

  async function saveGallery() {
    let newImages = []
    for (let i = 0; i < images.length; i++) {
      newImages.push(imageRefs.current[i].getImageDetails())
      newImages[i].imageId = images[i].imageId._id
    }
    console.log(newImages)

    const formData = new FormData();
    if (bgImg != originalBgImg) {
      if (bgFile) {
        formData.append('image', bgFile);
        formData.append('thumbnail', "background");
      } else {
        formData.append('backgroundImage', '');
      }
    }
    formData.append(`imaging`, JSON.stringify(newImages));
    formData.append('backgroundColor', color);
    formData.append('lightingColor', lightingColor);
    formData.append('lightingIntensity', lightingIntensity);
    formData.append('userId', currentUser);
    formData.append('backgroundEffecting', JSON.stringify({ stars: stars }));
    formData.append('backgroundImageRows', rows);
    formData.append('backgroundImageCols', cols);
    try {
      await updateGallery({ galleryId: gallery._id, changes: formData }).unwrap();
      setIsDirty(false);
      navigate(`/galleries/${gallery._id}`, { replace: true, state: { from } });
    } catch (err) {
      console.error("Failed to save gallery changes:", err);
      toast("Unable to save gallery changes. Please try again later.", { type: "error" });
    }
  }

  function changeBgColor(newColor) {
    setColor(newColor)
    sceneControlRef.current.updateSceneBg(bgImg, rows, cols, newColor)
    setIsDirty(true);
  }

  function toggleStars() {
    setStars(!stars)
    setIsDirty(true);
  }

  function changeBgImg(img, file) {
    setBgFile(file)
    setBgImg(img)
    sceneControlRef.current.updateSceneBg(img, rows, cols, color)
    setIsDirty(true);
  }

  function changeNumRows(rows) {
    setRows(rows)
    sceneControlRef.current.updateSceneBg(bgImg, rows, cols, color)
    setIsDirty(true);
  }

  function changeNumCols(cols) {
    setCols(cols)
    sceneControlRef.current.updateSceneBg(bgImg, rows, cols, color)
    setIsDirty(true);
  }

  function handleSidePanel() {
    setVisible(!visible)
    if (!visible) {
      setActivePane('details') // Default to details pane when opening via gear button
    }
  }

  function handleOpenAddImage() {
    setCurrImgId(null) // Clear selected image
    setActivePane('upload') // Set to upload pane
    setVisible(true) // Open the side panel
  }

  function handleLighting(color, intensity) {
    setLightingColor(color)
    setLightingIntensity(intensity)
    setIsDirty(true);
  }

  // drag and drop to canvas example ref: https://stackblitz.com/edit/js-q39ien?file=index.js
  // drag and drop ref: https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API
  function addNewImage(event) {
    const imageId = event.dataTransfer.getData("text/plain");
    const newImageIndex = userImages.findIndex(img => img._id === imageId)
    // make sure we don't already have this image
    if (newImageIndex !== -1) {
      const newImage = userImages[newImageIndex]
      console.log("adding new image: " + imageId)
      clientToCanvasCoord(event)
      let newImages = images.slice()
      const ratio = newImage.width / newImage.height
      const newGalleryImage = {
        imageId: newImage,
        rotation: 0,
        positionX: vector.x,
        positionY: vector.y,
        positionZ: 0,
        width: ratio * 10,
        height: 10,
        hue: 0,
        saturation: 0.5,
        brightness: 0.5, 
        contrast: 0.5,
        cropping: {x: 0, y: 0, z: 1, w: 1},
        shape: "square"
      }
      setImages([...newImages, newGalleryImage])
      setIsDirty(true);
    } else {
      console.log("already have image " + imageId + " in the gallery.")
    }
  }

  function scrollToTop() {
    if (visible && sidePanelScrollRef?.current) {
      sidePanelScrollRef.current.scrollIntoView({ behavior: "smooth" });
    } else {
      // Reference: https://stackoverflow.com/questions/33188994/scroll-to-the-top-of-the-page-after-render-in-react-js
      // Reference: https://www.w3schools.com/howto/howto_js_scroll_to_top.asp
      // Reference: PlatformGalleryMapPage.scrollToCanvas function
      window.scrollTo({ top: 0, behavior: "smooth" });
      // document.body.scrollTop = 0; // For Safari
      // document.documentElement.scrollTop = 0; // For Chrome, Firefox, IE and Opera
    }
  }

  function handleNextImage(delta) {
    // filteredIndices will contain all images if there are no filters applied
    if (!currImgId || !filteredIndices.length) return

    const currIndex = images.findIndex(img => img.imageId._id === currImgId)
    const filteredIndex = filteredIndices.indexOf(currIndex)
    const nextIndex = (filteredIndex + delta + filteredIndices.length) % filteredIndices.length
    const nextFilteredIndex = filteredIndices[nextIndex]
    goToImageHelper(nextFilteredIndex, currIndex)
  }

  // returns 10 x 10 square thumbnails
  function getSquareThumbnails(images) {
    return images.map(img => {
      let x, y, z, w;
      let newHeight, newWidth;
      if (img.width < img.height) {
        newWidth = 10
        newHeight = 10 * img.height / img.width
        x = 0
        z = 1
        y = 0.5 - 5 / newHeight
        w = 0.5 + 5 / newHeight
      } else {
        newWidth = 10 * img.width / img.height
        newHeight = 10
        x = 0.5 - 5 / newWidth
        z = 0.5 + 5 / newWidth
        y = 0
        w = 1
      }
      return({
        ... img, 
        width: newWidth,
        height: newHeight,
        cropping: {x, y, z, w}
      })
    })
  }

  function prepareMLInput(thumbnails) {
    let updatedImgs = []
    for (let i = 0; i < images.length; i++) {
      const img = imageRefs.current[i].getImageDetails()
      updatedImgs.push(img)
      updatedImgs[i].imageId = images[i].imageId
    }
    const inputImages = updatedImgs.map(img => (
      {
        imageId: img.imageId._id,
        imageUrl: img.imageId.imageUrl,
        width: thumbnails ? 10 : img.width,
        height: thumbnails ? 10 : img.height
      }
    ))
    return inputImages
  }

  function applyMLOutput(output, thumbnails) {
    let toBeRemoved = []
    let outputIndex = 0

    // console.log(output)
    // console.log(images)
    images.map((image, index) => {
      if (outputIndex >= output.length || !output[outputIndex] || output[outputIndex].imageId !== image.imageId._id) {
        toBeRemoved.push(index)
      } else {
        // console.log("updating")
        imageRefs.current[index].updateImagePosition(output[outputIndex].positionX,
          output[outputIndex].positionY, output[outputIndex].positionZ, output[outputIndex].rotation)
        outputIndex++
      }
    })

    let updatedImgs = []
    for (let i = 0; i < images.length; i++) {
      const img = imageRefs.current[i].getImageDetails()
      updatedImgs.push(img)
      updatedImgs[i].imageId = images[i].imageId
    }
    let newImages = thumbnails ? getSquareThumbnails(updatedImgs) : updatedImgs.slice()
    toBeRemoved.map(index => {
      newImages.splice(index, 1)
    })
    setImages([...newImages])
    setIsDirty(true)
    // console.log(newImages)
  }

  const fetchImgPositionsKmeans = async (ref, cropThumbnails) => {
    const id = toast.loading("Generating new image positions. This may take a few minutes.");
    generateNewImagePositionsByKmeans.current = id;
    console.log(cropThumbnails)
    try {
      const inputImages = prepareMLInput(cropThumbnails)
      const response = await getPositionsKmeans({ inputImages: inputImages, refImage: ref }).unwrap();
      applyMLOutput(response, cropThumbnails)
      toast.update(id, {
        render: "Successfully generated new image positions.",
        type: "success",
        isLoading: false,
        autoClose: 5000
      });
      generateNewImagePositionsByKmeans.current = null;
    } catch (err) {
      console.error(err.data.message);
      toast.update(id, {
        render: "Unable to generate new image positions. Please try again later.",
        type: "error",
        isLoading: false,
        autoClose: 5000
      });
      generateNewImagePositionsByKmeans.current = null;
    }
  }

  const fetchImgPositionsTheme = async () => {
    const id = toast.loading("Generating new image positions. This may take a few minutes.");
    generateNewImagePositionsByTheme.current = id;

    try {
      const inputImages = prepareMLInput(false)
      const response = await getPositionsTheme({ inputImages: inputImages }).unwrap();
      applyMLOutput(response, false)
      toast.update(id, {
        render: "Successfully generated new image positions.",
        type: "success",
        isLoading: false,
        autoClose: 5000
      });
      generateNewImagePositionsByTheme.current = null;
    } catch (err) {
      console.error(err.data.message);
      toast.update(id, {
        render: "Unable to generate new image positions. Please try again later.",
        type: "error",
        isLoading: false,
        autoClose: 5000
      });
      generateNewImagePositionsByTheme.current = null;
    }
  }

  function changeImageZIndex(newZ) {
    if (!currImgId) return
    const index = images.findIndex(img => img.imageId._id === currImgId)
    imageRefs.current[index].updateImagePosition(null, null, newZ, null)
  }

  function changeCropping(x, y, z, w) {
    if (!currImgId) return
    const index = images.findIndex(img => img.imageId._id === currImgId)
    imageRefs.current[index].changeCropping(x, y, z, w)
  }

  // function handleImageLighting(color, intensity) {
  //   const index = images.findIndex(img => img.imageId._id === currImgId)
  //   imageRefs.current[index].changeLighting(color, intensity)
  // }

  function handleImageHSBC(hue, saturation, brightness, intensity) {
    const index = images.findIndex(img => img.imageId._id === currImgId)
    imageRefs.current[index].changeHSBC(hue, saturation, brightness, intensity)
  }

  function changeImageShape(shape) {
    const index = images.findIndex(img => img.imageId._id === currImgId)
    imageRefs.current[index].changeShape(shape)
  }

  // ref: https://stackoverflow.com/questions/3916191/download-data-url-file
  function takeScreenshot() {
    // TODO: open file explorer and let user save image
    // checkout: https://developer.mozilla.org/en-US/docs/Web/API/Window/showSaveFilePicker
    // showSaveFilePicker()
    const currIndex = images.findIndex(img => img.imageId._id === currImgId)
    if (currIndex !== -1) imageRefs.current[currIndex].setActive(false)
    const img = canvasRef.current?.toDataURL('image/png')
    const link = document.createElement("a");
    link.href = img;
    link.download = "gallery_screenshot";
    link.click();
  }

  function goToRandomImage() {
    if (!filteredIndices.length) return

    const currIndex = images.findIndex(img => img.imageId._id === currImgId)

    const indices = filteredIndices.filter(index => index !== currIndex)
    if (indices.length === 0) return

    const randomIndex = indices[Math.floor(Math.random() * indices.length)]
    goToImageHelper(randomIndex, currIndex)
  }

  function goToImageHelper(newIndex, currIndex) {
    if (currIndex !== -1) imageRefs.current[currIndex].setActive(false)
    imageRefs.current[newIndex].setActive(true)
    setCurrImgId(images[newIndex].imageId._id)
    const details = imageRefs.current[newIndex].getImageDetails()
    setCurrImgDetails({ ...details })
    moveCameraTo(details.positionX, details.positionY, 0)
    setVisible(true)
  }

  // ref for refs: https://mattclaffey.medium.com/adding-react-refs-to-an-array-of-items-96e9a12ab40c
  const imageRefs = useRef(new Array(images.length))
  const cameraControlRef = useRef()
  const sceneControlRef = useRef()
  RectAreaLightUniformsLib.init();

  const markAsDirty = () => setIsDirty(true);

  const renderedImages = images.map((img, index) => {
    const galleryImage = {...img, imageId: img.imageId._id}
    // console.log(galleryImage)
    return (
      <GalleryImage
        imageUrl={img.imageId.imageUrl}
        galleryImage={galleryImage}
        handleClick={() => handleClick(img.imageId._id)}
        key={img.imageId._id}
        handleDragStart={handleResizeStart}
        ref={(e) => imageRefs.current.splice(index, 1, e)}
        isEditing={isEditing}
        onModified={markAsDirty}
        visible={filteredIndices.includes(index)}
        isCropping={false}
      />
    )
  })

  const isRealGallery = gallery && gallery._id !== "111111111111111111111111"; // isRealGallery is all galleries except for the platform wide gallery
  const posterId = (isUser(gallery.posterId) ? gallery.posterId._id : gallery.posterId)
  const isOwner = (gallery && currentUser === posterId)

  const galleryEffects = {... gallery, backgroundEffects: {stars: stars},
    backgroundColor: color, backgroundImageCols: cols, backgroundImageRows: rows,
    lightingColor: lightingColor, lightingIntensity: lightingIntensity
  }

  // notes about CameraControls:
  // - dolly doesn't seem to work as well for 2d (unlike orbitcontrols), replaced dolly controls with zoom
  // - but there's a much more direct way of controlling zoom than orbitcontrols, which is nice
  return (
    <>
      <div className="">
        <div className="d-flex px-3" style={{ position: 'absolute', zIndex: 1 }}>
          {/*{isRealGallery && <BackButton />}*/}
          {isRealGallery && (
            <BackButton onClick={() => handleNavigationConfirm(from || `/galleries/${gallery._id}`)} />
          )}
          {gallery.visibility == "Private" && ( // Referenced: ImageThumbnail.tsx lines 163 - 169
            <img
              src={toStaticUrl("/private.jpg")}
              alt="Locked"
              // className="position-absolute"
              style={{
                width: '30px',
                height: '30px',
                objectFit: 'contain',
                marginRight: '8px',
                marginTop: '10px',
                filter: 'invert(1)' // make the lock white colour
              }}
            />
          )}
          <h1 className="text-light text-truncate" style={{maxWidth: '1000px'}}>{gallery.name}</h1>
          &nbsp; &nbsp;
          {/*{isRealGallery && <UserLabel userId={gallery.posterId} />}*/}
          {isRealGallery && (
            <UserLabel userId={gallery.posterId} onClick={() => handleNavigationConfirm(`/users/${gallery.posterId._id}`)} />
          )}
          {/* { // Referenced: GalleryDetailsPage.tsx lines 130 - 137
              gallery.visibility === "Private" &&
              <div className="mt-3 ms-1">
                  <Badge bg="dark">
                      Private
                  </Badge>
              </div>
          } */}
        </div>

        <div className="d-flex p-3" style={{ position: 'absolute', zIndex: 1, right: 0 }}>
          {!isEditing && isOwner && (
            <>
              <button
                onClick={() => navigate(`edit`)}
                className="btn btn-primary"
              >
                Edit Gallery
              </button>
              &nbsp; &nbsp;
            </>
          )}
          {isEditing &&
            <>
              <OverlayTrigger
                placement="bottom"
                overlay={<Tooltip>Save changes and go back to gallery page</Tooltip>}
              >
                <div className="save-and-exit-button">
                  <BasicConfirm
                    title="Save & Exit"
                    body="Save changes made to gallery? You will be sent back to the Gallery Details Page afterwards."
                    disabled={false}
                    handleConfirm={saveGallery}
                    isConfirming={isSaving}
                  />
                </div>
              </OverlayTrigger>
              &nbsp; &nbsp;
              <OverlayTrigger
                placement="bottom"
                overlay={<Tooltip>Edit gallery, add images, edit images, and more</Tooltip>}
              >
                <Button onClick={handleSidePanel}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-gear" viewBox="0 0 16 16">
                    <path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492M5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0" />
                    <path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52zm-2.633.283c.246-.835 1.428-.835 1.674 0l.094.319a1.873 1.873 0 0 0 2.693 1.115l.291-.16c.764-.415 1.6.42 1.184 1.185l-.159.292a1.873 1.873 0 0 0 1.116 2.692l.318.094c.835.246.835 1.428 0 1.674l-.319.094a1.873 1.873 0 0 0-1.115 2.693l.16.291c.415.764-.42 1.6-1.185 1.184l-.291-.159a1.873 1.873 0 0 0-2.693 1.116l-.094.318c-.246.835-1.428.835-1.674 0l-.094-.319a1.873 1.873 0 0 0-2.692-1.115l-.292.16c-.764.415-1.6-.42-1.184-1.185l.159-.291A1.873 1.873 0 0 0 1.945 8.93l-.319-.094c-.835-.246-.835-1.428 0-1.674l.319-.094A1.873 1.873 0 0 0 3.06 4.377l-.16-.292c-.415-.764.42-1.6 1.185-1.184l.292.159a1.873 1.873 0 0 0 2.692-1.115z" />
                  </svg>
                </Button>
              </OverlayTrigger>
              &nbsp; &nbsp;
              <OverlayTrigger
                placement="bottom"
                overlay={<Tooltip>Add images</Tooltip>}
              >
                <Button onClick={handleOpenAddImage} className="add-images-shortcut-button">
                  <div className="position-relative">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-image" viewBox="0 0 16 16">
                      <path d="M6.002 5.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0" />
                      <path d="M2.002 1a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V3a2 2 0 0 0-2-2zm12 1a1 1 0 0 1 1 1v6.5l-3.777-1.947a.5.5 0 0 0-.577.093l-3.71 3.71-2.66-1.772a.5.5 0 0 0-.63.062L1.002 12V3a1 1 0 0 1 1-1z" />
                    </svg>
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" className="bi bi-plus position-absolute" style={{ top: '-7px', right: '-15px' }} viewBox="0 0 16 16">
                      <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z" />
                    </svg>
                  </div>
                </Button>
              </OverlayTrigger>
              &nbsp; &nbsp;
            </>
          }

          <OverlayTrigger
            placement="bottom"
            overlay={<Tooltip>Filter images</Tooltip>}
          >
            <Button onClick={() => setOpenFilter(prev => !prev)} className="filter-button position-relative" ref={filterButtonRef}>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-filter" viewBox="0 0 16 16">
                <path d="M6 10.5a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 0 1h-3a.5.5 0 0 1-.5-.5m-2-3a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7a.5.5 0 0 1-.5-.5m-2-3a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5" />
              </svg>
              {/* https://getbootstrap.com/docs/5.0/components/badge/ */}
              <span className={`position-absolute top-0 start-100 translate-middle p-2 bg-danger border border-light rounded-circle
              ${(filterTags.length > 0 || filterSearch.length > 0) ? 'tw:opacity-100' : 'tw:opacity-0'}
              tw:transition-opacity tw:duration-500 tw:ease-in-out
              `}>
                <span className="visually-hidden">Filter tag applied</span>
              </span>
            </Button>
          </OverlayTrigger>
          &nbsp; &nbsp;

          <OverlayTrigger
            placement="bottom"
            overlay={<Tooltip>Take screenshot</Tooltip>}
          >
            <Button onClick={takeScreenshot} className="screenshot-button">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-camera" viewBox="0 0 16 16">
                <path d="M15 12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h1.172a3 3 0 0 0 2.12-.879l.83-.828A1 1 0 0 1 6.827 3h2.344a1 1 0 0 1 .707.293l.828.828A3 3 0 0 0 12.828 5H14a1 1 0 0 1 1 1zM2 4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-1.172a2 2 0 0 1-1.414-.586l-.828-.828A2 2 0 0 0 9.172 2H6.828a2 2 0 0 0-1.414.586l-.828.828A2 2 0 0 1 3.172 4z" />
                <path d="M8 11a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5m0 1a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M3 6.5a.5.5 0 1 1-1 0 .5.5 0 0 1 1 0" />
              </svg>
            </Button>
          </OverlayTrigger>
          &nbsp; &nbsp;
          <OverlayTrigger
            placement="bottom"
            overlay={<Tooltip>Go to Random Image</Tooltip>}
          >
            <Button onClick={goToRandomImage} disabled={filteredIndices.length === 0} className="randomImage-button">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-binoculars" viewBox="0 0 16 16">
                <path d="M3 2.5A1.5 1.5 0 0 1 4.5 1h1A1.5 1.5 0 0 1 7 2.5V5h2V2.5A1.5 1.5 0 0 1 10.5 1h1A1.5 1.5 0 0 1 13 2.5v2.382a.5.5 0 0 0 .276.447l.895.447A1.5 1.5 0 0 1 15 7.118V14.5a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 14.5v-3a.5.5 0 0 1 .146-.354l.854-.853V9.5a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5v.793l.854.853A.5.5 0 0 1 7 11.5v3A1.5 1.5 0 0 1 5.5 16h-3A1.5 1.5 0 0 1 1 14.5V7.118a1.5 1.5 0 0 1 .83-1.342l.894-.447A.5.5 0 0 0 3 4.882zM4.5 2a.5.5 0 0 0-.5.5V3h2v-.5a.5.5 0 0 0-.5-.5zM6 4H4v.882a1.5 1.5 0 0 1-.83 1.342l-.894.447A.5.5 0 0 0 2 7.118V13h4v-1.293l-.854-.853A.5.5 0 0 1 5 10.5v-1A1.5 1.5 0 0 1 6.5 8h3A1.5 1.5 0 0 1 11 9.5v1a.5.5 0 0 1-.146.354l-.854.853V13h4V7.118a.5.5 0 0 0-.276-.447l-.895-.447A1.5 1.5 0 0 1 12 4.882V4h-2v1.5a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5zm4-1h2v-.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5z" />
              </svg>
            </Button>
          </OverlayTrigger>
        </div>

      </div >
      <div className="box" style={{ height: '100vh' }}>
        {/* To make canvas focusable and receive keydown events: https://stackoverflow.com/questions/12886286/addeventlistener-for-keydown-on-canvas */}
        <Canvas className="gallery-map-canvas"
          dpr={dpr}
          orthographic camera={{ zoom: 10, position: [0, 0, 1000] }}
          tabIndex='1'
          onPointerMissed={() => { setCurrImgId(null), setVisible(false), setOpenFilter(false) }}
          onMouseMove={(e) => handleMouseMove(e)}
          onPointerUp={handleResizeEnd}
          onDragEnter={(e) => e.preventDefault()}
          onDrop={(e) => addNewImage(e)}
          onDragOver={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if (e.code === "ShiftLeft") setKeepAspectRatio(true)
          }}
          onKeyUp={(e) => {
            if (e.code === "ShiftLeft") setKeepAspectRatio(false)
          }}
          gl={{ preserveDrawingBuffer: true }}
          ref={canvasRef}
        >
          <PerformanceMonitor onIncline={() => setDpr(2)} onDecline={() => setDpr(1)} ></PerformanceMonitor>
          {stars && <Stars radius={1} depth={50} count={500} factor={1} saturation={0} fade speed={1} />}
          <SceneController ref={sceneControlRef}
            bgImg={bgImg}
            rows={rows}
            cols={cols}
            color={color}
          />
          <Center />
          <ambientLight intensity={lightingIntensity} color={lightingColor} />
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
        </Canvas>
      </div>
      <div>
        <ImageSidePanel
          imageId={currImgId}
          currentUser={currentUser}
          gallery={gallery}
          handlePanelVisible={handleSidePanel}
          visible={visible}
          isEditing={isEditing}
          handleBgColor={changeBgColor}
          handleRemove={handleRemove}
          handleBgEffects={toggleStars}
          handleLighting={handleLighting}
          handleBgImg={changeBgImg}
          handleNumRows={changeNumRows}
          handleNumCols={changeNumCols}
          handleNextImage={handleNextImage}
          getImgPositionsTheme={fetchImgPositionsTheme}
          getImgPositionsKmeans={fetchImgPositionsKmeans}
          activePane={activePane}
          processingTheme={processingTheme || processingKmeans}
          handleImageZChange={changeImageZIndex}
          galleryImageEffects={currImgDetails}
          inGalleryImages={images}
          sidePanelScrollRef={sidePanelScrollRef}
          isRealGallery={isRealGallery}
          handleImageHSBC={handleImageHSBC} defaultKeepAspectRatio={defaultKeepAspectRatio} handleShape={changeImageShape}
          handleKeepRatio={() => setDefaultKeepAspectRatio(!defaultKeepAspectRatio)} galleryEffects={galleryEffects} handleCropping={changeCropping}
          onTagClick={handleTagClick}
          setImages={setImages}
        />
        <div className="justify-end py-3" style={{ position: 'fixed', bottom: 0, left: 10, zIndex: 10 }}>
          {/* Reference: https://wpengine.com/resources/sticky-back-to-top-button-tutorial/ */}
          {/* <input
            type="image"
            src={toStaticUrl("/backToTopIcon.png")}
            alt="Back to top"
            className="tw:w-16 tw:h-10 me-2"
            onClick={scrollToTop}
          /> */}
          {/* We can switch back to previous back to top icon if needed */}
          {(!isRealGallery || visible) && // "visible" means side panel is visible
            <OverlayTrigger
              placement="top"
              overlay={<Tooltip>Back to top</Tooltip>}
            >
              <button className="btn btn-primary tw:inline-flex tw:h-10 tw:w-10 tw:items-center tw:justify-center tw:rounded-full ms-3 gallery-map-back-to-top-button" onClick={scrollToTop}>
                <svg className="" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="3 0 18 22">
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="m5 15 7-7 7 7" />
                </svg>
              </button>
            </OverlayTrigger>
          }
        </div>
        <div className="justify-end py-3 gallery-map-interface-zoom-in-re-center-zoom-out-buttons" style={{ position: 'fixed', bottom: 0, right: 0, zIndex: 10 }}>
          <OverlayTrigger
            placement="top"
            overlay={<Tooltip>Zoom out</Tooltip>}
          >
            <button className="btn btn-primary tw:inline-flex tw:h-10 tw:w-10 tw:items-center tw:justify-center tw:rounded-full me-2" onClick={() => cameraControlRef.current.zoom(-1, true)}>
              <span className="tw:text-2xl tw:-translate-y-0.5">-</span>
            </button>
          </OverlayTrigger>
          <OverlayTrigger
            placement="top"
            overlay={<Tooltip>Re-center</Tooltip>}
          >
            <button className="btn btn-primary tw:inline-flex tw:h-10 tw:w-10 tw:items-center tw:justify-center tw:rounded-full me-2" onClick={() => {
              cameraPositionDest.set(0,0,0)
              cameraControlRef.current._targetEnd = cameraPositionDest
              cameraControlRef.current._zoomEnd = 10 // hard coded to be default = 10 for now
            }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-circle" viewBox="0 0 16 16">
                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
              </svg>
            </button>
          </OverlayTrigger>
          <OverlayTrigger
            placement="top"
            overlay={<Tooltip>Zoom in</Tooltip>}
          >
            <button className="btn btn-primary tw:inline-flex tw:h-10 tw:w-10 tw:items-center tw:justify-center tw:rounded-full me-3" onClick={() => { cameraControlRef.current.zoom(1, true) }}>
              <span className="tw:text-2xl tw:-translate-y-0.5">+</span>
            </button>
          </OverlayTrigger>
        </div>
      </div>
      <GalleryEditTour
        userId={gallery.posterId._id.toString()}
        isEditing={isEditing}
        visible={visible}
        onOpenSidePanel={handleSidePanel}
      />
      <FilterOverlay
        open={openFilter}
        target={filterButtonRef.current}
        onClose={() => setOpenFilter(false)}
        onTagChange={setFilterTags}
        onSearchChange={setFilterSearch}
        ref={filterOverlayRef}
      />
    </>
  );
}
