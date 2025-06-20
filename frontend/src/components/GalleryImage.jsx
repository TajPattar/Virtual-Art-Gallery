// import { useThree } from "@react-three/fiber";
// import { DragControls, Image, useCursor, Line } from "@react-three/drei";
// import { useState, useRef, useImperativeHandle, useEffect } from "react";
// import * as THREE from "three"

// import { useAppSelector } from "@/app/hooks";
// import { selectImageById } from "@/features/userImages/imagesslice";

// const TransformBox = {
//   NONE: 0,
//   TOP_LEFT: 1,
//   TOP_RIGHT: 2,
//   BOTTOM_LEFT: 3,
//   BOTTOM_RIGHT: 4,
//   ROTATE: 5
// }

// // cursor styles: https://developer.mozilla.org/en-US/docs/Web/CSS/cursor 
// function BoxPoint({pos, visible, style, ref, handleResizeStart}) {
//   const [hovered, setHovered] = useState(false);

//   // -11 is a magic number... bc box point pos = 10, so 10-11 = -1
//   // need to replace with proper constants
//   const linePoints = [[0, 0, -11], [0, -5, -11]]

//   const defaultControls = useThree(
//     (state) => state.controls,
//   );

//   function handleDragStart() {
//     defaultControls.enabled = false
//     handleResizeStart()
//   }

//   // bad: fix this later
//   // note that line is rotatable, maybe should move outside so it's not 
//   // -> but then repositioning is a pain
//   useCursor(hovered, style, 'auto')
//   return (
//     <mesh position={pos} 
//         onPointerOver={(e) => {
//           if (visible) {
//               (e.stopPropagation(), setHovered(true))
//           }
//         }}
//         onPointerOut={(e) => {setHovered(false)}}
//         visible={visible}
//         ref={ref}
//         onPointerDown={handleDragStart}
//     >
//       {style==='crosshair' && 
//       <>
//         <circleGeometry args={[0.5, 30]} />
//         <Line
//           // visible={clicked && !mode} 
//           points={linePoints}                  
//           color={"#23aaff"}
//           lineWidth={2}
//           // ref={rotateLineRef}
//         />
//       </>}
//       {style!=='crosshair' && <planeGeometry size={[0.25,0.25]} />}
//       <meshBasicMaterial color={"#23aaff"} />
//     </mesh>
//   )
// }

// // ref for drawing a box: https://stackoverflow.com/questions/68061538/difficulty-creating-basic-line-react-three-fiber-and-typescript 
// export const GalleryImage = ({ position, size, image, handleClick, ref, 
//   handleDragStart, resizeEndRef, isEditing, rotation, imageDetailsRef }) => {
//   const [hovered, setHovered] = useState(false);
//   const [clicked, setClicked] = useState(false)
//   const [mode, setMode] = useState(TransformBox.NONE)
//   const [dragStartVertices, setDragStartVertices] = useState(null)
//   const imageObj = useAppSelector(state => selectImageById(state, image))

//   // set once and reuse
//   const worldPosition = new THREE.Vector3();

//   // move image latently into the right spot
//   // this is because I want to keep (local) position = 0
//   // so that box scales well with it
//   useEffect(() => {
//     translateXY(imageRef, position[0], position[1])
//     imageRef.current.rotation.z = rotation
//     imageRef.current.getWorldPosition(worldPosition)
//   }, []); // empty here will make it only run once (tho it runs twice in dev)

//   const defaultControls = useThree(
//     (state) => state.controls,
//   );

//   // ref for position: https://discourse.threejs.org/t/get-object-position-in-a-three-js-scene-dynamically/9178 
//   // note that object.position is always relative
//   // store world position in worldPosition
//   function handleImageClick() {
//     handleClick()
//     setClicked(true)
//   }

//   function getImageDetails() {
//     const vertices = imageRef.current.geometry.attributes.position.array
//     const width = Math.abs(vertices[0] - vertices[9])
//     const height = Math.abs(vertices[0+1] - vertices[9+1])
//     imageRef.current.getWorldPosition(worldPosition)
//     return {
//             id: 0,
//             positionX: worldPosition.x,
//             positionY: worldPosition.y,
//             width: width,
//             height: height,
//             rotation: imageRef.current.rotation.z
//     }
//   }

//   // can't directly disable drag controls
//   // but CAN pass true/false as props to autoMatrixUpdate
//   function handleResizeStart(mode) {
//     handleDragStart(mode)
//     setMode(mode)
//     // make sure to make a copy!!
//     setDragStartVertices(imageRef.current.geometry.attributes.position.array.slice())
//   }

//   function translateXY(ref, x, y) {
//     ref.current.translateX(x)
//     ref.current.translateY(y)
//   }

//   function handleResizeEnd(mode) {
//     if (mode !== TransformBox.NONE &&  mode !== TransformBox.ROTATE) {
//       const vertices = imageRef.current.geometry.attributes.position.array
//       const xDiff = (vertices[0] - dragStartVertices[0] + (vertices[3] - dragStartVertices[3])) / 2
//       const yDiff = (vertices[0+1] - dragStartVertices[0+1] + (vertices[9+1] - dragStartVertices[9+1])) / 2

//       if((Math.abs(xDiff) > 0.0001 || Math.abs(yDiff) > 0.0001) || true) {
//         const width = Math.abs(vertices[0] - vertices[9])
//         const height = Math.abs(vertices[0+1] - vertices[9+1])

//         // update highlight border size
//         borderRef.current.scale.set(width/size[0], height/size[1])
//         translateXY(imageRef, xDiff, yDiff)

//         // recenter vertices, so point of rotation is in center
//         imageRef.current.geometry.center();

//         // need to update bounding sphere as well for collision detection
//         // okay to make it bigger, so use max rather than pythagorus to keep things simple
//         imageRef.current.geometry.boundingSphere.radius = Math.max(width, height)

//         // note: don't use the "box3 around object" method! it is inaccurate and screws up raycasting!!
//         // maybe forming a box around -> sets as bounding box, interfere with pre-existing sphere somehow?
//         // using relative positioning is the simplest way to reposition corner boxes...
//         topRightRef.current.position.set(width / 2, height / 2, 10)
//         topLeftRef.current.position.set(- width / 2, height / 2, 10)
//         bottomRightRef.current.position.set(width / 2, - height / 2, 10)
//         bottomLeftRef.current.position.set(- width / 2, - height / 2, 10)
//         rotateRef.current.position.set(0, height / 2 + 5, 10)
//         // translateXY(rotateLineRef, 0, yDiff)
//       }
//     }
//     setDragStartVertices(null)
//     setMode(TransformBox.NONE)
//     defaultControls.enabled = true
//   }

//   function handleResize(mousePos) {
//     if(!mode) return

//     const vertices = imageRef.current.geometry.attributes.position.array
//     const angle = imageRef.current.rotation.z
//     // calculate difference between corner position and mouse position
//     imageRef.current.getWorldPosition(worldPosition)
//     const rawDiffX = mousePos.x - worldPosition.x
//     const rawDiffY = mousePos.y - worldPosition.y

//     // this is a way to ensure uniform scaling, may be useful later (then take cos/sin)
//     const hyp = Math.sqrt(rawDiffX * rawDiffX + rawDiffY * rawDiffY)

//     // this ensures images scale nicely even when rotated
//     const diffX = rawDiffX * Math.cos(-angle) - rawDiffY * Math.sin(-angle)
//     const diffY = rawDiffX * Math.sin(-angle) + rawDiffY * Math.cos(-angle)

//     // instead of scaling the image, move the corners to the current mouse position
//     // this is how image plane is constructed:
//     // [top left, top right, bottom left, bottom right]
//     // there should be a better way to manage this...
//     // note: offset caused by whether scrolled up or not! should change mousePos -> screenPos? Is that even possible??
//     switch (mode) {
//       case TransformBox.TOP_RIGHT:
//         // update vertex positions of corners, use max to prevent setting img scale to negative
//         vertices[3] = vertices[9] = Math.max(diffX, vertices[6] + 0.1)
//         vertices[3+1] = vertices[0+1] = Math.max(diffY, vertices[6 + 1] + 0.1)
//         break;
//       case TransformBox.TOP_LEFT: // control top left and bottom left
//         vertices[0] = vertices[6] = Math.min(diffX, vertices[9] - 0.1)
//         vertices[0+1] = vertices[3+1] = Math.max(diffY, vertices[9 + 1] + 0.1)
//         break;
//       case TransformBox.BOTTOM_RIGHT:
//         vertices[9] = vertices[3] = Math.max(diffX, vertices[0] + 0.1)
//         vertices[9+1] = vertices[6+1] = Math.min(diffY, vertices[0 + 1] - 0.1)
//         break;
//       case TransformBox.BOTTOM_LEFT:
//         vertices[6] = vertices[0] = Math.min(diffX, vertices[3] - 0.1)
//         vertices[6+1] = vertices[9+1] = Math.min(diffY, vertices[3 + 1] - 0.1)
//         break;
//       case TransformBox.ROTATE:
//         imageRef.current.rotation.z = Math.atan2(rawDiffY, rawDiffX) - Math.PI / 2
//         break
//       default:
//         console.log('ERROR: This transform box label does not exist: ' + mode)
//         return
//     }

//     // this lets three know the positions have been changed, need to update them
//     imageRef.current.geometry.attributes.position.needsUpdate = true
//   }

//   // consider managing these better
//   useImperativeHandle(ref, () => ({ handleResize }));
//   useImperativeHandle(resizeEndRef, () => ({ handleResizeEnd }));
//   useImperativeHandle(imageDetailsRef, () => ({ getImageDetails }));

//   const imageRef = useRef()
//   const borderRef = useRef()

//   // surely there's a better way to handle the corners
//   const topLeftRef = useRef()
//   const topRightRef = useRef()
//   const bottomLeftRef = useRef()
//   const bottomRightRef = useRef()
//   const rotateRef = useRef()
//   // const rotateLineRef = useRef()

//   // ref: https://codesandbox.io/p/sandbox/btsbj?file=%2Fsrc%2Fstyles.css%3A10%2C13 
//   // Feed hover state into useCursor, which sets document.body.style.cursor to pointer|auto
//   // use e.stop propogation so that remain "hovered" when hovering overlapping objects
//   useCursor(hovered && isEditing, 'move', 'auto')
//   useCursor(hovered && !isEditing, 'pointer', 'auto')

//   const bottomLeft = [-size[0]/2, -size[1]/2, 10]
//   const bottomRight = [size[0]/2, -size[1]/2, 10]
//   const topRight = [size[0]/2, size[1]/2, 10]
//   const topLeft = [-size[0]/2, size[1]/2, 10]

//   const points = [bottomLeft,bottomRight, topRight,topLeft,bottomLeft]
//   // const linePoints = [[0, size[0] / 2 + 5, -1], [0, size[0] / 2, -1]]

//   // drag controls: to not let it interfere with camera controls, set camera controls to default!
//   // also interesting property of stacking images if dragging one on top of another (?)
//   // pivot controls: look interesting for 3d stuff, also has built in rotation
//   return (
//     <>
//       <DragControls autoTransform={!mode && isEditing}>
//         <Image url={imageObj.imageUrl}  position={[0,0,0]}
//           onClick={handleImageClick}
//           onPointerMissed={(e) => e.type === 'click' && (setClicked(false))}
//           onPointerOver={(e) => (e.stopPropagation(), setHovered(true))}
//           onPointerOut={(e) => setHovered(false)}
//           ref={imageRef}
//         >
//           <planeGeometry args={size} />
//           <Line
//             ref={borderRef}
//             points={points}
//             visible={clicked || hovered}                      
//             color={"#23aaff"}       // Default
//             lineWidth={3}           // In pixels (default)
//           />
//         {isEditing && 
//         <>
//           <BoxPoint ref={topLeftRef} pos={topLeft} visible={clicked && !mode}
//           style="nwse-resize" handleDrag={handleResize} handleResizeStart={() => handleResizeStart(TransformBox.TOP_LEFT)}/>
//           <BoxPoint ref={bottomRightRef} pos={bottomRight} visible={clicked && !mode} 
//           style="nwse-resize" handleDrag={handleResize} handleResizeStart={() => handleResizeStart(TransformBox.BOTTOM_RIGHT)}/>
//           <BoxPoint ref={topRightRef} pos={topRight} visible={clicked && !mode} 
//           style="nesw-resize" handleDrag={handleResize} handleResizeStart={() => handleResizeStart(TransformBox.TOP_RIGHT)}/>
//           <BoxPoint ref={bottomLeftRef} pos={bottomLeft} visible={clicked && !mode} 
//           style="nesw-resize" handleDrag={handleResize} handleResizeStart={() => handleResizeStart(TransformBox.BOTTOM_LEFT)}/>
//           <BoxPoint ref={rotateRef} pos={[0, size[0] / 2 + 5, 10]} visible={clicked && !mode} 
//           style="crosshair" handleDrag={handleResize} handleResizeStart={() => handleResizeStart(TransformBox.ROTATE)}/>
//         </>}
//         </Image>
//       </DragControls>
//     </>
//   );
// }


export const GalleryImage = ({ position, size, image, handleClick, ref,
  handleDragStart, resizeEndRef, isEditing, rotation, imageDetailsRef }) {
  return "gallery image"
}