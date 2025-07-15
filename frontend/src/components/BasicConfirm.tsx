import { useState } from "react"
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button'
import LoadingButton from "./buttons/LoadingButton";

export const BasicConfirm = ({ title, body, disabled, handleConfirm, isConfirming }:
    {
        title: string,
        body: string,
        disabled: boolean,
        handleConfirm: () => void | Promise<void>,
        isConfirming?: boolean
    }) => {
    const [show, setShow] = useState(false)
    const [err, setErr] = useState("")

    function handleClose() {
        setErr("")
        setShow(false)
    }

    const handleConfirmClick = async () => {
        await handleConfirm()
        setShow(false)
    }

    return (
        <>
            <button className="btn btn-primary tw:pointer-events-auto" onClick={() => { setShow(true) }} disabled={disabled}>{title}</button>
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
                    <LoadingButton
                        variant="primary"
                        onClick={handleConfirmClick}
                        isLoading={isConfirming}
                    >
                        Confirm
                    </LoadingButton>
                </Modal.Footer>
            </Modal>
        </>
    )
}