import { useState } from "react"
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button'

export const BasicConfirm = ({ title, body, disabled, handleConfirm }:
    { title: string, body: string, disabled: boolean, handleConfirm: () => void }) => {
    const [show, setShow] = useState(false)
    const [err, setErr] = useState("")

    function handleClose() {
        setErr("")
        setShow(false)
    }

    return (
        <>
            <button className="btn btn-primary tw:pointer-events-auto tw:mx-1" onClick={() => { setShow(true) }} disabled={disabled}>{title}</button>
            <Modal show={show} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>{title}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {body}
                    <p className="text-center errMsg">{err}</p>
                </Modal.Body>

                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={() => {
                        setShow(false)
                        handleConfirm()
                    }}>
                        Confirm
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    )
}