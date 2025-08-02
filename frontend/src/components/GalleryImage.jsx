import { useThree, useLoader } from "@react-three/fiber";
import { DragControls, useCursor, Line } from "@react-three/drei";
import { useState, useRef, useImperativeHandle, useEffect, Suspense } from "react";
import * as THREE from "three"

import { TransformBox } from "@/api/constants";
import { toStaticUrl } from "@/api/urls";

// ref for drawing a box: https://stackoverflow.com/questions/68061538/difficulty-creating-basic-line-react-three-fiber-and-typescript 
// cursor styles: https://developer.mozilla.org/en-US/docs/Web/CSS/cursor 
function BoxPoint({pos, visible, style, ref, handleResizeStart, size = 0.5}) {
  const [hovered, setHovered] = useState(false);

  const linePoints = [[0, 0, 0], [0, -5, 0]]

  const defaultControls = useThree(
    (state) => state.controls,
  );

  function handleDragStart() {
    if (!visible) return
    if (defaultControls) defaultControls.enabled = false
    handleResizeStart()
  }

  // bad: fix this later
  // note that line is rotatable, maybe should move outside so it's not 
  // -> but then repositioning is a pain
  useCursor(hovered, style, 'auto')
  return (
    <mesh position={pos} 
        onPointerOver={(e) => {
          if (visible) {
              (e.stopPropagation(), setHovered(true))
          }
        }}
        onPointerOut={(e) => {setHovered(false)}}
        visible={visible}
        ref={ref}
        onPointerDown={handleDragStart}
    >
      {style==='crosshair' && 
      <>
        <circleGeometry args={[size, 30]} />
        <Line
          points={linePoints}                  
          color={"#23aaff"}
          lineWidth={2}
        />
      </>}
      {style!=='crosshair' && <planeGeometry size={[size / 2, size / 2]} />}
      <meshBasicMaterial color={"#23aaff"} />
    </mesh>
  )
}

// note: not a good idea to init position with use effect,
// because then on rerender will reposition image
export const GalleryImage = ({ galleryImage, imageUrl, handleClick, handleDragStart, opacity, isEditing, 
  visible, isCropping, onModified, isDragging, quality=1.0, ref }) => {
  useEffect(() => {
    // console.log(galleryImage)
    setCropping(galleryImage.cropping)
    // if (materialRef.current.userData.uniforms) 
      // changeCropping(galleryImage.cropping.x, galleryImage.cropping.y,galleryImage.cropping.z,galleryImage.cropping.w)
  }, [galleryImage])
  
  const [hovered, setHovered] = useState(false | isCropping);
  const [clicked, setClicked] = useState(false)
  const [mode, setMode] = useState(TransformBox.COUNT)
  const [dragStartVertices, setDragStartVertices] = useState(null)
  const [ratio, setRatio] = useState(1)

  // image effects
  const [hue, setHue] = useState(galleryImage.hue)
  const [brightness, setBrightness] = useState(galleryImage.brightness)
  const [saturation, setSaturation] = useState(galleryImage.saturation)
  const [contrast, setContrast] = useState(galleryImage.contrast)
  const [cropping, setCropping] = useState(galleryImage.cropping)
  const [shape, setShape] = useState(galleryImage.shape)

  const {w_adjust, h_adjust} = getCropAdjust(galleryImage.cropping)
  const size = [galleryImage.width * w_adjust, galleryImage.height * h_adjust]
  const position = [galleryImage.positionX, galleryImage.positionY, galleryImage.positionZ]

  useImperativeHandle(ref, () => ({ handleResize, handleResizeEnd, getImageDetails, 
  updateImagePosition, setActive, changeHSBC, changeCropping, changeShape }));

  const worldPosition = new THREE.Vector3(); // set once and reuse
  const imageRef = useRef()
  const materialRef = useRef()
  const borderRef = useRef()

  const cornerRefs = useRef(new Array(TransformBox.COUNT))
  // NOTE: map won't run if it's empty, so just fill it with something
  const boxPositions = new Array(isCropping ? TransformBox.ROTATE : TransformBox.COUNT).fill(1)
  const corners = boxPositions.map((pos, index) => {
    let style;
    switch (index) {
      case TransformBox.TOP_LEFT:
        style = "nwse-resize"
        boxPositions[index] = function (width, height) { return [-width / 2, height / 2, 1]; }
        break
      case TransformBox.TOP_RIGHT:
        style = "nesw-resize"
        boxPositions[index] = function (width, height) { return [width / 2, height / 2, 1]; }
        break
      case TransformBox.BOTTOM_RIGHT:
        style = "nwse-resize"
        boxPositions[index] = function (width, height) { return [width / 2, -height / 2, 1]; }
        break
      case TransformBox.BOTTOM_LEFT:
        style = "nesw-resize"
        boxPositions[index] = function (width, height) { return [-width / 2, -height / 2, 1]; }
        break
      case TransformBox.ROTATE:
        style = "crosshair"
        boxPositions[index] = function (width, height) { return [0, height / 2 + 5, 1]; }
        break
      case TransformBox.LEFT:
        style = "ew-resize"
        boxPositions[index] = function (width, height) { return [-width / 2, 0, 1]; }
        break
      case TransformBox.RIGHT:
        style = "ew-resize"
        boxPositions[index] = function (width, height) { return [width / 2, 0, 1]; }
        break
      case TransformBox.TOP:
        style = "ns-resize"
        boxPositions[index] = function (width, height) { return [0, height / 2, 1]; }
        break
      case TransformBox.BOTTOM:
        style = "ns-resize"
        boxPositions[index] = function (width, height) { return [0, -height / 2, 1]; }
        break
    }
    const position = boxPositions[index](size[0], size[1])
    return (
      <BoxPoint ref={(e) => cornerRefs.current.splice(index, 1, e)} pos={position} visible={(isEditing && clicked && mode === TransformBox.COUNT) || isCropping}
        style={style} handleDrag={handleResize} handleResizeStart={() => handleResizeStart(index)} key={index} size={isCropping ? 0.1 : 0.5}/>
    )
  })

  // ref: https://codesandbox.io/p/sandbox/btsbj?file=%2Fsrc%2Fstyles.css%3A10%2C13 
  // Feed hover state into useCursor, which sets document.body.style.cursor to pointer|auto
  // use e.stop propogation so that remain "hovered" when hovering overlapping objects
  useCursor(hovered && isEditing && visible, 'move', 'auto')
  useCursor(hovered && !isEditing && visible, 'pointer', 'auto')

  let newPoints = []
  for (let i = 0; i < 4; i++) {
    newPoints.push(boxPositions[i](size[0], size[1]))
  }
  const points = [...newPoints, newPoints[0]]

  const img = useLoader(THREE.TextureLoader, imageUrl);
  img.colorSpace = THREE.SRGBColorSpace;
  const alphaTexture = shape ? useLoader(THREE.TextureLoader, toStaticUrl(`/${shape}_alpha.png`)) : null;

  const defaultControls = useThree(
    (state) => state.controls
  );

  // ref for position: https://discourse.threejs.org/t/get-object-position-in-a-three-js-scene-dynamically/9178 
  // note that object.position is always relative
  // store world position in worldPosition
  function handleImageClick() {
    if (!visible) return
    handleClick()
    setClicked(true)
  }

  function changeShape(shape) {
    setShape(shape)
  }

  function getImageDetails() {
    const vertices = imageRef.current.geometry.attributes.position.array
    const width = Math.abs(vertices[0] - vertices[9])
    const height = Math.abs(vertices[0+1] - vertices[9+1])
    imageRef.current.getWorldPosition(worldPosition)
    // NOTE: need to undo cropping effects on width/height here!
    const {w_adjust, h_adjust} = getCropAdjust(cropping)
    return {
      imageId: 0,
      positionX: worldPosition.x,
      positionY: worldPosition.y,
      positionZ: worldPosition.z,
      width: width / w_adjust,
      height: height / h_adjust,
      rotation: imageRef.current.rotation.z,
      hue: hue,
      saturation: saturation,
      brightness: brightness,
      contrast: contrast,
      cropping: cropping,
      shape: shape
    }
  }

  function setActive(isActive) {
    if (isActive) {
      setClicked(true)
    }
    else {
      setClicked(false)
    }
  }

  function changeHSBC(hue, saturation, brightness, contrast) {
    materialRef.current.userData.uniforms.in_hue.value = hue
    materialRef.current.userData.uniforms.in_saturation.value = saturation
    materialRef.current.userData.uniforms.in_brightness.value = brightness
    materialRef.current.userData.uniforms.in_contrast.value = contrast
    setHue(hue)
    setSaturation(saturation)
    setBrightness(brightness)
    setContrast(contrast)
  }

  function changeCropping(x, y, z, w) {
    materialRef.current.userData.uniforms.cropping.value = {x, y, z, w}
    const vertices = imageRef.current.geometry.attributes.position.array
    // step 1: get image original size (pre-cropping)
    const {w_adjust: old_w_adjust, h_adjust: old_h_adjust} = getCropAdjust(cropping)
    const width = Math.abs(vertices[0] - vertices[9]) / old_w_adjust
    const height = Math.abs(vertices[0+1] - vertices[9+1]) / old_h_adjust
    // step 2: change vertices to resize to original
    vertices[3] = vertices[9] = width / 2 
    vertices[0+1] = vertices[3+1] = height / 2
    vertices[6] = vertices[0] = -width / 2
    vertices[6+1] = vertices[9+1] = -height / 2
    // step 3: apply new cropping
    const {w_adjust, h_adjust} = getCropAdjust({x, y, z, w})
    vertices[3] = vertices[9] -= width - width * w_adjust
    vertices[0+1] = vertices[3+1] -= height - height * h_adjust
    // remember to let renderer know we've updated the vertices!
    imageRef.current.geometry.attributes.position.needsUpdate = true
    // call resize helper to reposition border box
    handleResizeEndHelper(vertices, 0, 0)
    setCropping({x, y, z, w})
  }

  function getCropAdjust(cropping) {
    const cropping_w = cropping.z - cropping.x
    const cropping_h = cropping.w - cropping.y
    const w_adjust = cropping_w < cropping_h ? cropping_w / cropping_h : 1
    const h_adjust = cropping_h < cropping_w ? cropping_h / cropping_w : 1
    return {w_adjust, h_adjust}
  }

  function updateImagePosition(x, y, z, rotation) {
    imageRef.current.getWorldPosition(worldPosition)
    if (x !== null && y !== null) {
      translateXY(imageRef, x - worldPosition.x, y - worldPosition.y)
    }
    if (rotation !== null) imageRef.current.rotation.z = rotation
    if (z !== null) imageRef.current.translateZ(z - worldPosition.z)
  }

  // can't directly disable drag controls
  // but CAN pass true/false as props to autoMatrixUpdate
  function handleResizeStart(mode) {
    handleDragStart(mode)
    setMode(mode)
    const vertices = imageRef.current.geometry.attributes.position.array
    const width = Math.abs(vertices[0] - vertices[9])
    const height = Math.abs(vertices[0+1] - vertices[9+1])
    setRatio(height / width)
    // make sure to make a copy!!
    setDragStartVertices(vertices.slice())
  }

  function translateXY(ref, x, y) {
    ref.current.translateX(x)
    ref.current.translateY(y)
  }

  function handleResizeEndHelper(vertices, xDiff, yDiff) {
    const width = Math.abs(vertices[0] - vertices[9])
    const height = Math.abs(vertices[0+1] - vertices[9+1])

    // update highlight border size
    borderRef.current.scale.set(width/size[0], height/size[1])
    // console.log("resizing")
    translateXY(imageRef, xDiff, yDiff)

    // recenter vertices, so point of rotation is in center
    imageRef.current.geometry.center();

    // collision sphere auto-updated already

    // note: don't use the "box3 around object" method! it is inaccurate and screws up raycasting!!
    // maybe forming a box around -> sets as bounding box, interfere with pre-existing sphere somehow?
    // using relative positioning is the simplest way to reposition corner boxes...
    cornerRefs.current.map((corner, index) => {
      const pos = boxPositions[index](width, height)
      corner.position.set(pos[0], pos[1], pos[2])
    })
  }

  function handleResizeEnd(mode) {
    if (mode !== TransformBox.COUNT && mode !== TransformBox.ROTATE) {
      const vertices = imageRef.current.geometry.attributes.position.array
      const xDiff = (vertices[0] - dragStartVertices[0] + (vertices[3] - dragStartVertices[3])) / 2
      const yDiff = (vertices[0+1] - dragStartVertices[0+1] + (vertices[9+1] - dragStartVertices[9+1])) / 2
      handleResizeEndHelper(vertices, xDiff, yDiff)
    }
    if (onModified) {
      onModified();
    }
    setDragStartVertices(null)
    setMode(TransformBox.COUNT)
    if (defaultControls) defaultControls.enabled = true
  }

  function handleResize(mousePos, keepAspectRatio) {
    if(mode === TransformBox.COUNT) return

    const vertices = imageRef.current.geometry.attributes.position.array
    const angle = imageRef.current.rotation.z
    // calculate difference between corner position and mouse position
    imageRef.current.getWorldPosition(worldPosition)
    const rawDiffX = mousePos.x - worldPosition.x
    const rawDiffY = mousePos.y - worldPosition.y

    // this ensures images scale nicely even when rotated
    // note: the formula is no different from the usual "rotate vector by angle" formula
    // EXCEPT that angle needs to be negative (?)
    const diffX = rawDiffX * Math.cos(-angle) - rawDiffY * Math.sin(-angle)
    const diffY = rawDiffX * Math.sin(-angle) + rawDiffY * Math.cos(-angle)

    // instead of scaling the image, move the corners to the current mouse position
    // this is how image plane is constructed: [top left, top right, bottom left, bottom right]
    // there should be a better way to manage this...
    // note: offset caused by whether scrolled up or not! should change mousePos -> screenPos? Is that even possible??
    switch (mode) {
      case TransformBox.RIGHT:
        // update vertex positions of corners, use max to prevent setting img scale to negative
        vertices[3] = vertices[9] = Math.max(diffX, vertices[6] + 0.1)
        break;
      case TransformBox.TOP:
        vertices[0+1] = vertices[3+1] = Math.max(diffY, vertices[9 + 1] + 0.1)
        break;
      case TransformBox.BOTTOM:
        vertices[9+1] = vertices[6+1] = Math.min(diffY, vertices[0 + 1] - 0.1)
        break;
      case TransformBox.LEFT:
        vertices[6] = vertices[0] = Math.min(diffX, vertices[3] - 0.1)
        break;
      case TransformBox.ROTATE:
        imageRef.current.rotation.z = Math.atan2(rawDiffY, rawDiffX) - Math.PI / 2
        break
      case TransformBox.TOP_RIGHT:
        vertices[3] = vertices[9] = Math.max(diffX, vertices[6] + 0.1)
        vertices[3+1] = vertices[0+1] = Math.max(keepAspectRatio ? diffX * ratio: diffY, vertices[6 + 1] + 0.1)
        break;
      case TransformBox.TOP_LEFT:
        vertices[0] = vertices[6] = Math.min(diffX, vertices[9] - 0.1)
        vertices[0+1] = vertices[3+1] = Math.max(keepAspectRatio ? -diffX * ratio: diffY, vertices[9 + 1] + 0.1)
        break;
      case TransformBox.BOTTOM_RIGHT:
        vertices[9] = vertices[3] = Math.max(diffX, vertices[0] + 0.1)
        vertices[9+1] = vertices[6+1] = Math.min(keepAspectRatio ? -diffX * ratio: diffY, vertices[0 + 1] - 0.1)
        break;
      case TransformBox.BOTTOM_LEFT:
        vertices[6] = vertices[0] = Math.min(diffX, vertices[3] - 0.1)
        vertices[6+1] = vertices[9+1] = Math.min(keepAspectRatio ? diffX * ratio: diffY, vertices[3 + 1] - 0.1)
        break;
      default:
        console.log('ERROR: This transform box label does not exist: ' + mode)
        return
    }

    // this lets three know the positions have been changed, need to update them
    imageRef.current.geometry.attributes.position.needsUpdate = true
  }

  // drag controls: to not let it interfere with camera controls, set camera controls to default!
  // also interesting property of stacking images if dragging one on top of another (?)
  return (
    <>
      <DragControls autoTransform={mode === TransformBox.COUNT && isEditing && clicked && visible} 
      onDragEnd={() => {
        if (isEditing && onModified) {
          onModified();
        }
      }}>
        <mesh position={position}
          onClick={(e) => {
            if (isDragging) return
            handleImageClick()
            e.stopPropagation()
          }}
          onPointerMissed={(e) => {
            setHovered(false)
            if (e.type === 'click') setClicked(false)
          }}
          onPointerOver={(e) => {
            if (isDragging) return
            e.stopPropagation()
            setHovered(true)}}
          onPointerOut={(e) => setHovered(false)}
          ref={imageRef}
          rotation={[0, 0, galleryImage.rotation]}
          visible={visible}
        >
          <planeGeometry args={size} />
          <Suspense fallback={<meshStandardMaterial color={"white"} />}>
          <meshStandardMaterial ref={materialRef} map={img} toneMapped={false} transparent opacity={opacity ? opacity: 1} alphaMap={alphaTexture}  
            onBeforeCompile={(shader) => {
              // ref: https://github.com/mrdoob/three.js/blob/master/examples/webgl_materials_modified.html
              // ref: https://github.com/mjurczyk/openvdb/blob/0fd970df144030b16d0e0075d8303d47f7031c07/src/openvdb/three/VolumeBasicMaterial.js#L108
              // ref: https://jsfiddle.net/m8xs1you/1/
              // ref (original map shader chunk): https://github.com/mrdoob/three.js/blob/dev/src/renderers/shaders/ShaderChunk/map_fragment.glsl.js
              // alternative to onBeforeCompile = TSL: https://github.com/mrdoob/three.js/wiki/Three.js-Shading-Language

              // cropping: define a box from (x,y) to (z,w) on texcoords [(0,0), (1,1)] 
              shader.uniforms.cropping = {value: new THREE.Vector4(cropping.x, cropping.y, cropping.z, cropping.w)};
              shader.uniforms.in_hue = {value: hue};
              shader.uniforms.in_saturation = {value: saturation};
              shader.uniforms.in_brightness = {value: brightness};
              shader.uniforms.in_contrast = {value: contrast};
              
              const shaderHelpers = `
              // hsbc ref: https://discussions.unity.com/t/hue-saturation-brightness-contrast-shader/545966/3
              // originally for unity, adapted for webgl
              // changes:
              // - changed unity's lerp to mix
              // - changed all float3/4s to vec3/4s
              // - changed all integer values (eg: 1) to floats/doubles (eg: 1.0). WebGL does not auto convert int to float/double
              // - changed dot() to vec3(dot()). Unity seems to auto convert float to float3 if container is float3

              vec3 applyHue(vec3 aColor, float aHue)
              {
                  float angle = radians(aHue);
                  vec3 k = vec3(0.57735, 0.57735, 0.57735);
                  float cosAngle = cos(angle);
                  //Rodrigues' rotation formula
                  return aColor * cosAngle + cross(k, aColor) * sin(angle) + k * dot(k, aColor) * (1.0 - cosAngle);
              }

              vec4 applyHSBEffect(vec4 startColor, vec4 hsbc)
              {
                  float final_hue = 360.0 * hsbc.r;
                  float final_brightness = hsbc.g * 2.0 - 1.0;
                  float final_contrast = hsbc.b * 2.0;
                  float final_saturation = hsbc.a * 2.0;

                  vec4 outputColor = startColor;
                  outputColor.rgb = applyHue(outputColor.rgb, final_hue);
                  outputColor.rgb = (outputColor.rgb - 0.5f) * (final_contrast) + 0.5f;
                  outputColor.rgb = outputColor.rgb + final_brightness;      
                  vec3 intensity = vec3(dot(outputColor.rgb, vec3(0.299,0.587,0.114)));
                  outputColor.rgb = mix(intensity, outputColor.rgb, final_saturation);

                  return outputColor;
              }
              `;

              shader.fragmentShader = `
                uniform vec4 cropping;
                uniform float in_hue;
                uniform float in_saturation;
                uniform float in_brightness;
                uniform float in_contrast;
                
                ${shaderHelpers}

                ${shader.fragmentShader}
                `.replace(
                    `#include <map_fragment>`,
                    `
                    // ref: https://github.com/pmndrs/drei/blob/master/src/core/Image.tsx
                    // NOTE: "texture" is a reserved word! don't use it!

                    float cropped_w = cropping.z - cropping.x;
                    float cropped_h = cropping.w - cropping.y;
                    vec4 mapped_texture = texture2D(map, (vMapUv) * vec2(cropped_w, cropped_h) + vec2(cropping.x, cropping.y));
                    diffuseColor *= applyHSBEffect(mapped_texture, vec4(in_hue, in_brightness, in_contrast, in_saturation));
                  `
                );

                if (materialRef.current) materialRef.current.userData = shader
            }}
          />
          </Suspense>
          <Line
            ref={borderRef}
            points={points}
            visible={(clicked || hovered) && visible || isCropping}                      
            color={"#23aaff"}       // Default
            lineWidth={3}           // In pixels (default)
          />
        {isEditing && 
        <>
        {corners}
        </>}
        </mesh>
      </DragControls>
    </>
  );
}
