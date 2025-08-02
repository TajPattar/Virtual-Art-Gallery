import { useLockBodyScroll } from "@/hooks/useLockBodyScroll"
import React, { useState, useRef, useEffect } from "react"
import { Button, Image, Modal, OverlayTrigger, Tooltip } from "react-bootstrap"

interface ImageModalProps {
  show: boolean
  src: string
  onClose: () => void
}

const DEFAULT_ZOOM = 1
const MIN_ZOOM = 0.5
const MAX_ZOOM = 5
const ZOOM_STEP = 0.1

// https://react-bootstrap.netlify.app/docs/components/modal/
// https://www.geeksforgeeks.org/reactjs/using-the-useref-hook-to-change-an-elements-style-in-react/
// https://www.upbeatcode.com/react/how-to-implement-zoom-image-in-react/
// https://www.dhiwise.com/post/ultimate-guide-to-efficiently-managing-react-onwheel-events
const ImageModal = ({ src, show, onClose }: ImageModalProps) => {
  const [zoom, setZoom] = useState(DEFAULT_ZOOM)
  const imgRef = useRef<HTMLImageElement>(null)
  const posRef = useRef({ x: 0, y: 0 })
  const dragRef = useRef({ x: 0, y: 0, down: false })
  useLockBodyScroll(show)

  const reset = () => {
    setZoom(DEFAULT_ZOOM)
    posRef.current = { x: 0, y: 0 }
    if (imgRef.current) {
      imgRef.current.style.transform = `translate(0px, 0px) scale(${DEFAULT_ZOOM})`
    }
  }

  useEffect(() => {
    if (!show) {
      reset()
    }
  }, [show])

  const setZoomClamp = (delta: number) => {
    setZoom(prevZoom => {
      const newZoom = Math.min(Math.max(prevZoom + delta, MIN_ZOOM), MAX_ZOOM)
      // console.log(newZoom)
      if (imgRef.current) {
        imgRef.current.style.transform = `translate(${posRef.current.x}px, ${posRef.current.y}px) scale(${newZoom})`
      }
      return newZoom
    })
  }

  // https://www.dhiwise.com/post/react-mouseevent-how-to-handle-user-interactions-with-ease
  const onMouseDown = (e: React.MouseEvent) => {
    dragRef.current = { x: e.clientX, y: e.clientY, down: true }
  }

  const onMouseUp = () => {
    dragRef.current.down = false
  }

  const onMouseMove = (e: React.MouseEvent) => {
    // console.log("Mouse position:", e.clientX, e.clientY)
    // console.log("dragRef.current.down ", dragRef.current.down)

    if (!dragRef.current.down) return
    const dx = e.clientX - dragRef.current.x
    const dy = e.clientY - dragRef.current.y
    // console.log("{dx,dy}: ", JSON.stringify({ dx, dy }))
    dragRef.current.x = e.clientX
    dragRef.current.y = e.clientY
    // console.log("dragRef: ", JSON.stringify(dragRef))
    posRef.current.x += dx
    posRef.current.y += dy
    if (imgRef.current) {
      imgRef.current.style.transform = `translate(${posRef.current.x}px, ${posRef.current.y}px) scale(${zoom})`
    }
  }

  const onWheel = (e: React.WheelEvent) => {
    // console.log("e.deltaY:", e.deltaY);
    const deltaSign = Math.sign(e.deltaY)
    const scale = 1- deltaSign * ZOOM_STEP
    const newZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom * scale))
    // console.log("newZoom: ", newZoom)
    if (newZoom === zoom) return

    // https://jkettmann.com/jr-to-sr-refactoring-react-pan-and-zoom-image-component
    if (imgRef.current) {
      const rect = imgRef.current.getBoundingClientRect()
      const offsetX = e.clientX - rect.left
      const offsetY = e.clientY - rect.top
      const relX = (offsetX - posRef.current.x) / zoom
      const relY = (offsetY - posRef.current.y) / zoom
      const newPosX = e.clientX - rect.left - relX * newZoom
      const newPosY = e.clientY - rect.top - relY * newZoom
      posRef.current = { x: newPosX, y: newPosY }
    }

    setZoom(newZoom)
    if (imgRef.current) {
      imgRef.current.style.transform = `translate(${posRef.current.x}px, ${posRef.current.y}px) scale(${newZoom})`
    }
  }

  return (
    <Modal
      show={show}
      onHide={onClose}
      centered
      className="tw:select-none"
      fullscreen
      contentClassName="bg-dark"
      dialogClassName="m-0"
    >

      <OverlayTrigger
        placement="bottom"
        overlay={<Tooltip>Exit</Tooltip>}
      >
        {/* btn btn-primary tw:inline-flex tw:h-10 tw:w-10 tw:items-center tw:justify-center tw:rounded-full me-2 */}
        <Button onClick={onClose} className="position-absolute top-0 end-0 tw:z-999 tw:rounded-full tw:mr-7 tw:mt-4 tw:h-10 tw:w-10 tw:inline-flex tw:items-center tw:justify-center tw:cursor-pointer tw:border-[#212529]" variant="light">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-x-lg" viewBox="0 0 16 16">
            <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z" />
          </svg>
        </Button>
      </OverlayTrigger>

      <div className="position-absolute bottom-0 end-0 tw:space-x-3 tw:mr-7 tw:mb-4 tw:z-999">
        <OverlayTrigger
          placement="top"
          overlay={<Tooltip>Zoom Out</Tooltip>}
        >
          <Button onClick={() => setZoomClamp(-0.5)} className="tw:rounded-full tw:h-10 tw:w-10 tw:inline-flex tw:items-center tw:justify-center tw:z-1000 tw:cursor-pointer tw:border-[#212529]" variant="light">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-dash-lg" viewBox="0 0 16 16">
              <path fillRule="evenodd" d="M2 8a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11A.5.5 0 0 1 2 8" />
            </svg>
          </Button>
        </OverlayTrigger>

        <OverlayTrigger
          placement="top"
          overlay={<Tooltip>Zoom In</Tooltip>}
        >
          <Button onClick={() => setZoomClamp(0.5)} className="tw:z-999 tw:rounded-full tw:h-10 tw:w-10 tw:inline-flex tw:items-center tw:justify-center tw:cursor-pointer tw:border-[#212529]" variant="light">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-plus-lg" viewBox="0 0 16 16">
              <path fillRule="evenodd" d="M8 2a.5.5 0 0 1 .5.5v5h5a.5.5 0 0 1 0 1h-5v5a.5.5 0 0 1-1 0v-5h-5a.5.5 0 0 1 0-1h5v-5A.5.5 0 0 1 8 2" />
            </svg>
          </Button>
        </OverlayTrigger>
      </div>

      <Modal.Body
        className="d-flex justify-content-center align-items-center p-0 tw:cursor-grab tw:h-screen tw:overflow-hidden"
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseDown={onMouseDown}
        onWheel={onWheel}
      >
        <Image
          ref={imgRef}
          src={src}
          // fluid
          className="mx-auto tw:max-h-full tw:max-w-full"
          draggable={false}
        />
      </Modal.Body>
    </Modal>
  )
}

export default ImageModal