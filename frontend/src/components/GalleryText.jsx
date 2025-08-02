import { Text, DragControls } from "@react-three/drei"
import { useState, useEffect } from "react"

export const GalleryText = ({color, text, position, size, isEditing, visible, onClick}) => {
    const [hovered, setHovered] = useState(false)
    const [clicked, setClicked] = useState(false)

    useEffect(() => {
        if (hovered) document.body.style.cursor = 'pointer'
        return () => (document.body.style.cursor = 'auto')
    }, [hovered])

    return(
        <DragControls autoTransform={isEditing && visible} >
        <Text color={color} anchorX="center" anchorY="middle" position={position} fontSize={size} outlineColor={hovered || clicked? "#23aaff" : ""}
            outlineWidth={hovered || clicked ? size / 10 : 0}
            onClick={() => {
                setClicked(true)
                onClick()
            }}
            onPointerMissed={() => setClicked(false)}
            onPointerOver={(e) => (e.stopPropagation(), setHovered(true))}
            onPointerOut={() => setHovered(false)}
        >
            {text}
        </Text>
        </DragControls>
    )
}