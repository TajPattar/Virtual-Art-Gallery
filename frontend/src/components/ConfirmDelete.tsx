import { useState } from "react"
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button'
import LoadingButton from "./buttons/LoadingButton";

interface ConfirmDeleteFormFields extends HTMLFormControlsCollection {
    searchFor: HTMLInputElement
}
interface ConfirmDeleteFormElements extends HTMLFormElement {
    readonly elements: ConfirmDeleteFormFields
}

// for deleting a single item in single image/gallery page, enter "-1" as numDeleting
export const ConfirmDelete = ({ numDeleting, handleDelete, isDeleting }:
    {
        numDeleting: number,
        handleDelete: () => Promise<void>,
        isDeleting?: boolean
    }) => {
    const [deleting, setDeleting] = useState(false)
    const [err, setErr] = useState("")

    const handleConfirmDelete = async (e: React.FormEvent<ConfirmDeleteFormElements>) => {
        e.preventDefault()
        const { elements } = e.currentTarget
        const input = elements.searchFor.value
        if (input === 'delete') {
            await handleDelete()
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
        <>
            <button onClick={() => { setDeleting(true) }} disabled={numDeleting === 0} className="btn btn-danger tw:pointer-events-auto">
                Delete {(numDeleting > 0) ? `(${numDeleting})` : ""}
            </button>
            <Modal show={deleting} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Confirm Delete</Modal.Title>
                </Modal.Header>

                <form onSubmit={handleConfirmDelete}>
                    <Modal.Body>
                        Please type 'delete' in the text area below to confirm you want to delete {numDeleting > 0 ? numDeleting : 1} item(s).
                        <br></br>
                        <div className="row mt-3">
                            <div className="col-8 offset-2">
                                <input
                                    className="form-control"
                                    type="text"
                                    id="searchFor"
                                    name="searchFor"
                                    defaultValue=""
                                />
                            </div>
                        </div>
                        <p className="text-center errMsg">{err}</p>
                    </Modal.Body>

                    <Modal.Footer>
                        <Button variant="secondary" onClick={handleClose}>
                            Close
                        </Button>
                        <LoadingButton variant="primary" type="submit" isLoading={isDeleting}>
                            Confirm
                        </LoadingButton>
                    </Modal.Footer>
                </form>
            </Modal>
        </>
    )
}