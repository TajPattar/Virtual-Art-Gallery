import { useThree, useLoader, extend } from "@react-three/fiber";
import { DragControls, useCursor, Line, shaderMaterial } from "@react-three/drei";
import { useState, useRef, useImperativeHandle, useEffect } from "react";
import * as THREE from "three"

import { TransformBox } from "@/api/constants";
// import vertexShader from "@/shaders/vertex.glsl"
// import fragmentShader from "@/shaders/fragment.glsl"

const ImageShaderMaterial = shaderMaterial(
  {
    map: new THREE.Texture(),
    cropping: new THREE.Vector4(0, 0, 0, 0),
  },
  /* glsl */`
  // from: https://github.com/pmndrs/drei/blob/master/src/core/Image.tsx

  varying vec2 vUv;
  varying vec2 vPos;

  void main() {
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
    vUv = uv;
    vPos = position.xy;
  }
  `,
  /* glsl */`
  #ifdef GL_ES
  precision mediump float;
  #endif
  // ref: https://codesandbox.io/p/sandbox/github/mysterybear/r3f-image-crop?file=%2Fsrc%2Fshaders%2Ffragment.glsl%3A5%2C1-14%2C2

  varying vec2 vUv;
  uniform sampler2D map;
  uniform vec4 cropping;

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
      float hue = 360.0 * hsbc.r;
      float brightness = hsbc.g * 2.0 - 1.0;
      float contrast = hsbc.b * 2.0;
      float saturation = hsbc.a * 2.0;

      vec4 outputColor = startColor;
      outputColor.rgb = applyHue(outputColor.rgb, hue);
      outputColor.rgb = (outputColor.rgb - 0.5f) * (contrast) + 0.5f;
      outputColor.rgb = outputColor.rgb + brightness;      
      vec3 intensity = vec3(dot(outputColor.rgb, vec3(0.299,0.587,0.114)));
      outputColor.rgb = mix(intensity, outputColor.rgb, saturation);

      return outputColor;
  }

  void main() {
    vec4 texture = texture2D(map, vUv);
    float xMask = step(vUv.x, 1.0 - cropping.y) * step(cropping.w, vUv.x);
    float yMask = step(vUv.y, 1.0 - cropping.x) * step(cropping.z, vUv.y);
    gl_FragColor = vec4(xMask * yMask) * applyHSBEffect(texture, vec4(1.0, 0.5, 0.5, 0.5));

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
  `
)

extend({ ImageShaderMaterial })

// cursor styles: https://developer.mozilla.org/en-US/docs/Web/CSS/cursor 
function BoxPoint({pos, visible, style, ref, handleResizeStart}) {
  const [hovered, setHovered] = useState(false);

  const linePoints = [[0, 0, 0], [0, -5, 0]]

  const defaultControls = useThree(
    (state) => state.controls,
  );

  function handleDragStart() {
    defaultControls.enabled = false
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
        <circleGeometry args={[0.5, 30]} />
        <Line
          points={linePoints}                  
          color={"#23aaff"}
          lineWidth={2}
        />
      </>}
      {style!=='crosshair' && <planeGeometry size={[0.25,0.25]} />}
      <meshBasicMaterial color={"#23aaff"} />
    </mesh>
  )
}

// ref for drawing a box: https://stackoverflow.com/questions/68061538/difficulty-creating-basic-line-react-three-fiber-and-typescript 
export const GalleryImage = ({ position, size, imageUrl, handleClick, ref, 
  handleDragStart, isEditing, rotation, initLightingColor, initLightingIntensity, onModified }) => {
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false)
  const [mode, setMode] = useState(TransformBox.COUNT)
  const [dragStartVertices, setDragStartVertices] = useState(null)
  const [lightingColor, setLightingColor] = useState(initLightingColor)
  const [lightingIntensity, setLightingIntensity] = useState(initLightingIntensity)

  // set once and reuse
  const worldPosition = new THREE.Vector3();
  const imageRef = useRef()
  
  useImperativeHandle(ref, () => ({ handleResize, handleResizeEnd, getImageDetails, updateImagePosition, setActive, changeLighting }));

  const borderRef = useRef()

  const cornerRefs = useRef(new Array(TransformBox.COUNT))
  // NOTE: map won't run if it's empty, so just fill it with something
  const boxPositions = new Array(TransformBox.COUNT).fill(1)
  const corners = boxPositions.map((pos, index) => {
    let style;
    switch (index) {
      case TransformBox.TOP_LEFT:
        style = "nwse-resize"
        boxPositions[index] = function (width, height) { return [-width / 2, height / 2, 10]; }
        break
      case TransformBox.TOP_RIGHT:
        style = "nesw-resize"
        boxPositions[index] = function (width, height) { return [width / 2, height / 2, 10]; }
        break
      case TransformBox.BOTTOM_RIGHT:
        style = "nwse-resize"
        boxPositions[index] = function (width, height) { return [width / 2, -height / 2, 10]; }
        break
      case TransformBox.BOTTOM_LEFT:
        style = "nesw-resize"
        boxPositions[index] = function (width, height) { return [-width / 2, -height / 2, 10]; }
        break
      case TransformBox.ROTATE:
        style = "crosshair"
        boxPositions[index] = function (width, height) { return [0, height / 2 + 5, 10]; }
        break
      case TransformBox.LEFT:
        style = "ew-resize"
        boxPositions[index] = function (width, height) { return [-width / 2, 0, 10]; }
        break
      case TransformBox.RIGHT:
        style = "ew-resize"
        boxPositions[index] = function (width, height) { return [width / 2, 0, 10]; }
        break
      case TransformBox.TOP:
        style = "ns-resize"
        boxPositions[index] = function (width, height) { return [0, height / 2, 10]; }
        break
      case TransformBox.BOTTOM:
        style = "ns-resize"
        boxPositions[index] = function (width, height) { return [0, -height / 2, 10]; }
        break
    }
    const position = boxPositions[index](size[0], size[1])
    return (
      <BoxPoint ref={(e) => cornerRefs.current.splice(index, 1, e)} pos={position} visible={clicked && mode === TransformBox.COUNT}
        style={style} handleDrag={handleResize} handleResizeStart={() => handleResizeStart(index)} key={index}/>
    )
  })

  // ref: https://codesandbox.io/p/sandbox/btsbj?file=%2Fsrc%2Fstyles.css%3A10%2C13 
  // Feed hover state into useCursor, which sets document.body.style.cursor to pointer|auto
  // use e.stop propogation so that remain "hovered" when hovering overlapping objects
  useCursor(hovered && isEditing, 'move', 'auto')
  useCursor(hovered && !isEditing, 'pointer', 'auto')

  let newPoints = []
  for (let i = 0; i < 4; i++) {
    newPoints.push(boxPositions[i](size[0], size[1]))
  }
  const points = [...newPoints, newPoints[0]]

  const img = useLoader(THREE.TextureLoader, imageUrl);
  img.colorSpace = THREE.SRGBColorSpace;

  // note: not a good idea to init position with use effect,
  // because then on rerender will reposition image

  const defaultControls = useThree(
    (state) => state.controls
  );

  // ref for position: https://discourse.threejs.org/t/get-object-position-in-a-three-js-scene-dynamically/9178 
  // note that object.position is always relative
  // store world position in worldPosition
  function handleImageClick() {
    handleClick()
    setClicked(true)
  }

  function getImageDetails() {
    const vertices = imageRef.current.geometry.attributes.position.array
    const width = Math.abs(vertices[0] - vertices[9])
    const height = Math.abs(vertices[0+1] - vertices[9+1])
    imageRef.current.getWorldPosition(worldPosition)
    return {
      imageId: 0,
      positionX: worldPosition.x,
      positionY: worldPosition.y,
      positionZ: worldPosition.z,
      width: width,
      height: height,
      rotation: imageRef.current.rotation.z,
      lightingColor: lightingColor,
      lightingIntensity: lightingIntensity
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

  function changeLighting(color, intensity) {
    setLightingColor(color)
    setLightingIntensity(intensity)
  }

  function updateImagePosition(x, y, z, rotation) {
    imageRef.current.getWorldPosition(worldPosition)
    if (x && y) {
      translateXY(imageRef, x - worldPosition.x, y - worldPosition.y)
    }
    if (rotation) imageRef.current.rotation.z = rotation
    if (z) imageRef.current.translateZ(z - worldPosition.z)
  }

  // can't directly disable drag controls
  // but CAN pass true/false as props to autoMatrixUpdate
  function handleResizeStart(mode) {
    handleDragStart(mode)
    setMode(mode)
    // make sure to make a copy!!
    setDragStartVertices(imageRef.current.geometry.attributes.position.array.slice())
  }

  function translateXY(ref, x, y) {
    ref.current.translateX(x)
    ref.current.translateY(y)
  }

  function handleResizeEnd(mode) {
    if (mode !== TransformBox.COUNT && mode !== TransformBox.ROTATE) {
      const vertices = imageRef.current.geometry.attributes.position.array
      const xDiff = (vertices[0] - dragStartVertices[0] + (vertices[3] - dragStartVertices[3])) / 2
      const yDiff = (vertices[0+1] - dragStartVertices[0+1] + (vertices[9+1] - dragStartVertices[9+1])) / 2

      if((Math.abs(xDiff) > 0.0001 || Math.abs(yDiff) > 0.0001) || true) {
        const width = Math.abs(vertices[0] - vertices[9])
        const height = Math.abs(vertices[0+1] - vertices[9+1])

        // update highlight border size
        borderRef.current.scale.set(width/size[0], height/size[1])
        console.log("resizing")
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
    }
    if (onModified) {
      onModified();
    }
    setDragStartVertices(null)
    setMode(TransformBox.COUNT)
    defaultControls.enabled = true
  }

  function handleResize(mousePos, keepAspectRatio) {
    if(mode === TransformBox.COUNT) return

    const vertices = imageRef.current.geometry.attributes.position.array
    const width = Math.abs(vertices[0] - vertices[9])
    const height = Math.abs(vertices[0+1] - vertices[9+1])
    const ratio = height / width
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
    // this is how image plane is constructed:
    // [top left, top right, bottom left, bottom right]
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

  const vertices = imageRef.current ? imageRef.current.geometry.attributes.position.array : null
  const width = vertices ? Math.abs(vertices[0] - vertices[9]) : size[0]
  const height = vertices ? Math.abs(vertices[0+1] - vertices[9+1]) : size[1]
  // TODO: figure out how values correspond; right now this crops bottom left corner-square
  // TODO: need to resize after cropping & make sure fit mesh too; maybe investigate how three/drei's image does auto-cover
  const cropping = new THREE.Vector4(0.5, 0.5, 0.0, 0.0)

  // drag controls: to not let it interfere with camera controls, set camera controls to default!
  // also interesting property of stacking images if dragging one on top of another (?)
  return (
    <>
      <DragControls autoTransform={mode === TransformBox.COUNT && isEditing && clicked} 
      onDragEnd={() => {
        if (isEditing && onModified) {
          onModified();
        }
      }}>
        <mesh position={[position[0], position[1], position[2]]}
          onClick={handleImageClick}
          onPointerMissed={(e) => e.type === 'click' && (setClicked(false))}
          onPointerOver={(e) => (e.stopPropagation(), setHovered(true))}
          onPointerOut={(e) => setHovered(false)}
          ref={imageRef}
          rotation={[0, 0, rotation]}
        >
          {/* <rectAreaLight intensity={lightingIntensity} width={width} height={height}/> */}
          <planeGeometry args={size} />
          {/* transparent is an inherited prop! */}
          <imageShaderMaterial map={img} cropping={cropping} transparent toneMapped={false}/>
          {/* <meshStandardMaterial map={img} toneMapped={false} transparent color={lightingIntensity !== 0? lightingColor : "white"} /> */}
          <Line
            ref={borderRef}
            points={points}
            visible={clicked || hovered}                      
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
