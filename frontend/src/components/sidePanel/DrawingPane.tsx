import { useState, useRef, useEffect } from "react";
import { Form, Modal, Button } from "react-bootstrap";
import LoadingButton from "../buttons/LoadingButton";

interface position {
    x: number,
    y: number
}

// ref for fetching offsetX/y: https://stackoverflow.com/questions/31519758/reacts-mouseevent-doesnt-have-offsetx-offsety
// ref for drawing canvas: https://github.com/mrdoob/three.js/blob/master/examples/webgl_materials_texture_canvas.html 
// additional ref for brush sizes (notice how we need to use context.begin to separate strokes): https://codepen.io/javascriptacademy-stash/pen/porpeoJ 
export const DrawingPane = ({hideDrawingPane, saveDrawingImage, processingRequest} : 
    {hideDrawingPane: () => void, saveDrawingImage: (refImage:string, cropThumbnail:boolean) => void, processingRequest: boolean}) => {
    const [painting, setPainting] = useState(false)
    const [drawingStartPos, setDrawingStartPos] = useState<position>({x: 0, y:0})
    const [color, setColor] = useState('#000000')
    const [usingEraser, setUsingEraser] = useState(false)
    const [size, setSize] = useState(10)
    const [uploadedDrawing, setUploadedDrawing] = useState("")
    const [cropThumbnail, setCropThumbnail] = useState(true)

    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        if (canvasRef.current) {
            canvasRef.current.width =  window.innerWidth * 0.8
            canvasRef.current.height = window.innerHeight * 0.8
            const drawContext = canvasRef.current.getContext("2d");
            if (drawContext) {
                // drawContext.clearRect( 0, 0, canvasRef.current.width, canvasRef.current.height );
                drawContext.fillStyle = '#FFFFFF';
				drawContext.fillRect( 0, 0, canvasRef.current.width, canvasRef.current.height );
            }
        }
    }, [canvasRef]);

    useEffect(() => {
        if (canvasRef.current && uploadedDrawing) {
            const drawContext = canvasRef.current.getContext("2d");
            if (drawContext) {
                // clear canvas first
                drawContext.fillStyle = '#FFFFFF';
				drawContext.fillRect( 0, 0, canvasRef.current.width, canvasRef.current.height );

                // upload image
                const img = new Image();
                img.src = uploadedDrawing
                img.onload = () => {
                    if (!canvasRef.current) return
                    // ref to fit image: https://stackoverflow.com/questions/23104582/scaling-an-image-to-fit-on-canvas
                    // note the main idea is to resize + recenter
                    var ratio = Math.min (canvasRef.current.width / img.width, canvasRef.current.height / img.height);
                    var centerShift_x = (canvasRef.current.width - img.width * ratio) / 2;
                    var centerShift_y = (canvasRef.current.height - img.height * ratio) / 2;  
                    drawContext.drawImage(img, 0,0, img.width, img.height, centerShift_x, centerShift_y, img.width * ratio, img.height * ratio); 
                };
            }
        }
    }, [uploadedDrawing]);

    function draw(x:number, y:number) {
        const drawContext = canvasRef.current?.getContext("2d");
        if (drawContext) {
            drawContext.moveTo(drawingStartPos.x, drawingStartPos.y);
            // ref for erasing: https://stackoverflow.com/questions/3328906/erasing-in-html5-canvas
            if (usingEraser) {
                // drawContext.globalCompositeOperation = "destination-out";
                // drawContext.strokeStyle = "rgba(0,0,0,1)";
                drawContext.strokeStyle = '#ffffff';
            } else {
                // drawContext.globalCompositeOperation = "source-over"; // hardcode for now, since we only have 2 modes
                drawContext.strokeStyle = color;
            }
            drawContext.lineWidth = size
            drawContext.lineCap = 'round';
            drawContext.lineTo(x, y);
            drawContext.stroke();
        }
        // reset drawing start position to current position.
        setDrawingStartPos({x: x, y: y})
    }

    // TODO: need to send this to the backend for processing
    // ref for saving image: https://stackoverflow.com/questions/923885/capture-html-canvas-as-gif-jpg-png-pdf 
    function handleSaveImage() {
        let quality = 1.0
        canvasRef.current?.toBlob(function(blob){
            if (!blob) return
            quality = Math.min(16479 / blob.size, 1.0)
        },'image/png');
        const img = canvasRef.current?.toDataURL('image/png', quality)

        // console.log(img)
        if(img) {
            saveDrawingImage(img, cropThumbnail)
        }
    }

    const uploadDrawing = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        const file = e.target.files?.[0];
        if (file) {
            const imageUrl = URL.createObjectURL(file);
            setUploadedDrawing(imageUrl)
        }
    }

    return(
        <>
        <Modal.Body>
        <div className='d-flex'>
            <div className="p-3">
                <Form.Group className="py-3">
                    <Form.Label>Tools</Form.Label>
                    <div className="d-flex">
                        <div className="p-3">
                            <Button disabled={!usingEraser} onClick={() => setUsingEraser(false)}>Pen</Button>
                        </div>
                        <div className="p-3">
                            <Button disabled={usingEraser} onClick={() => setUsingEraser(true)}>Eraser</Button>
                        </div>
                    </div>
                </Form.Group>
                <Form.Group className="py-3">
                    <Form.Label>Size</Form.Label>
                    <Form.Range min="1" max="250" step="1" defaultValue={10} onChange={(e) => 
                        setSize(Number(e.target.value))}/>
                    <p>{size}</p>
                </Form.Group>
                <Form.Group className="py-3">
                    <Form.Label>Colour</Form.Label>
                    <div className="d-flex">
                        <div className="p-2">
                            <Form.Control type="color" defaultValue={color} id="color" onChange={(e) => setColor(e.target.value)}/>
                        </div>
                    </div>
                </Form.Group>
                <Form.Group className="py-3">
                    <Form.Label>Upload Image</Form.Label>
                    <Form.Control type="file" accept="image/*" onChange={uploadDrawing} />
                </Form.Group>
                <Form.Group className="p-3">
                    <Form.Label>Crop images into thumbnails</Form.Label>
                    <Form.Check type="checkbox" id="crop" label="crop" checked={cropThumbnail} onChange={() => setCropThumbnail(!cropThumbnail)}/>
                </Form.Group>
            </div>
            <div className="bg-light">
                <canvas
                    ref={canvasRef}
                    onPointerDown={(e) => {
                        setPainting(true);
                        setDrawingStartPos({x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY});
                    }}
                    onPointerUp={() => {
                        setPainting(false)
                        const drawContext = canvasRef.current?.getContext("2d");
                        drawContext?.stroke()
                        drawContext?.beginPath()
                    }}
                    onPointerLeave={() => setPainting(false)}
                    onPointerMove={(e) => {
                        if ( painting ) {
                            draw(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
                        }
                    }}
                >
                </canvas>
            </div>
        </div>
        </Modal.Body>
        <Modal.Footer>
            <Button variant="secondary" onClick={hideDrawingPane}>
                Cancel
            </Button>
            <LoadingButton
                variant="primary"
                onClick={handleSaveImage}
                isLoading={processingRequest}
            >
                Confirm
            </LoadingButton>
        </Modal.Footer>
        </>
    )
}