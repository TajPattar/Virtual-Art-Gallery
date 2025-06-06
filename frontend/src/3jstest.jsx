import { Box3, Sphere } from 'three'
import { Suspense, useState, useRef, useEffect, useMemo } from 'react'
import { Canvas, extend, useLoader, useThree, useFrame } from '@react-three/fiber'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'
// import './styles.css'

extend({ OrbitControls })

function Controls() {
  const controls = useRef()
  const { camera, gl } = useThree()
  useFrame(() => controls.current.update())
  return <orbitControls ref={controls} args={[camera, gl.domElement]} enableDamping dampingFactor={0.1} maxZoom={40} minZoom={1.25} />
}

function Cell({ color, shape, fillOpacity }) {
  const [hovered, set] = useState(false)
  return (
    <mesh onPointerOver={() => set(true)} onPointerOut={() => set(false)}>
      <meshBasicMaterial attach="material" color={hovered ? '#373740' : color} opacity={fillOpacity} depthWrite={false} transparent />
      <bufferGeometry attach="geometry" args={[shape]} />
    </mesh>
  )
}

function Svg({ url }) {
  const { paths } = useLoader(SVGLoader, url)
  const shapes = useMemo(
    () => paths.flatMap((p, i) => p.toShapes(true).map(shape => ({ shape, color: p.color, fillOpacity: p.userData.style.fillOpacity }))),
    [paths]
  )

  const [center, setCenter] = useState([0, 0, 0])
  const ref = useRef()
  useEffect(() => {
    const box = new Box3().setFromObject(ref.current)
    const sphere = new Sphere()
    box.getBoundingSphere(sphere)
    setCenter([-sphere.center.x, -sphere.center.y, 0])
  }, [])

  return (
    <group position={center} ref={ref}>
      {shapes.map(props => (
        <Cell key={props.shape.uuid} {...props} />
      ))}
    </group>
  )
}

export default function Test() {
  return (
    <Canvas orthographic camera={{ position: [0, 0, 50], zoom: 10, up: [0, 0, 1], far: 10000 }}>
      <Suspense fallback={null}>
        <Svg url="/map.svg" />
      </Suspense>
      <Controls />
    </Canvas>
  )
}

// createRoot(document.getElementById('root')).render(<Test />)
