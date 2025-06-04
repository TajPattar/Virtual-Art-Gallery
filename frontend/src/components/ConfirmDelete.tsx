import { useState } from "react"
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button'

interface ConfirmDeleteFormFields extends HTMLFormControlsCollection {
    searchFor: HTMLInputElement
}
interface ConfirmDeleteFormElements extends HTMLFormElement {
    readonly elements: ConfirmDeleteFormFields
}

export const ConfirmDelete = ({disabled, numDeleting, handleDelete}:{disabled:boolean, numDeleting:number, handleDelete:()=>void}) => {
    const [deleting, setDeleting] = useState(false)
    const [err, setErr] = useState("")

    const handleConfirmDelete = (e: React.FormEvent<ConfirmDeleteFormElements>) => {
        e.preventDefault()
        const { elements } = e.currentTarget
        const input = elements.searchFor.value
        if (input === 'delete') {
            handleDelete()
            setDeleting(false)
            setErr("")
        } else {
            setErr("Please enter 'delete' to confirm deletion.")
        }
    }

    function handleClose() {
        setErr("")
        setDeleting(false)
    }

    return (
        <div>
            <button onClick={() => {setDeleting(true)}} disabled={disabled}>Delete ({numDeleting})</button>
            <Modal show={deleting} onHide={handleClose}>
            <Modal.Header closeButton>
                <Modal.Title>Confirm Delete</Modal.Title>
            </Modal.Header>

            <form onSubmit={handleConfirmDelete}>
            <Modal.Body>
                Please type 'delete' in the text area below to confirm you want to delete {numDeleting} item(s).
                <br></br>
                <div className="d-flex justify-content-center">
                    <input
                        type="text"
                        id="searchFor"
                        name="searchFor"
                        defaultValue=""
                    />
                </div>
                <p className="text-center errMsg">{err}</p>
            </Modal.Body>

            <Modal.Footer>
                <Button variant="secondary" onClick={handleClose}>
                    Close
                </Button>
                <Button variant="primary" type="submit">
                    Confirm
                </Button>
            </Modal.Footer>
            </form>
            </Modal>
        </div>
    )
}