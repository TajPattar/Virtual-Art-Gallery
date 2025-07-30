import { useState } from "react"
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button'
import LoadingButton from "./buttons/LoadingButton";
import { useGetGalleriesByUserIdQuery, useGetGalleryByIdQuery } from "@/features/userGalleries/galleriesAPI";
import { Gallery } from "@/features/userImages/imagesTypes";

export const BasicConfirm = ({ title, body, disabled, handleConfirm, isConfirming, showGallerySelector = false, userId, showVisibilitySelector = false}:
    {
        title: string,
        body: string,
        disabled: boolean,
        handleConfirm: (gallery?: Gallery) => void | Promise<void>,
        isConfirming?: boolean,
        showGallerySelector?: boolean // optional, originally added for Adding multiple images to a gallery on the Images tab
        userId?: string // optional, originally added for Adding multiple images to a gallery on the Images tab
        showVisibilitySelector?: boolean;
    }) => {
    const [show, setShow] = useState(false)
    const [err, setErr] = useState("")
    const [selectedGalleryId, setSelectedGalleryId] = useState<string>("");
    const [visibility, setVisibility] = useState<"Public" | "Private">("Public");


    const { data: galleries, isLoading: isLoadingGalleries } = useGetGalleriesByUserIdQuery(
        userId!, 
        { 
            skip: !showGallerySelector || !show || !userId 
        }
    );

    function handleClose() {
        setErr("")
        setSelectedGalleryId("")
        setShow(false)
    }

    const handleConfirmClick = async () => {
        if (showGallerySelector && !selectedGalleryId) {
            setErr("Please select a gallery");
            return;
        }

        const selectedGallery = showGallerySelector 
            ? galleries?.find(g => g._id === selectedGalleryId)
            : undefined;

        if (showGallerySelector && !selectedGallery) {
            setErr("Please select a valid gallery");
            return;
        }

        // if (selectedGallery === undefined) {
        //     setErr("Please select a valid gallery");
        //     return;
        // }

        // const galleryObject = useGetGalleryByIdQuery(selectedGallery._id);

        await handleConfirm({ ...selectedGallery, visibility });
        setSelectedGalleryId("");
        setErr("");
    }

    return (
        <>
            <button className="btn btn-primary tw:pointer-events-auto" onClick={() => { setShow(true) }} disabled={disabled}>{title}</button>
            <Modal show={show} onHide={handleClose} size={showGallerySelector ? "lg" : undefined}>
                <Modal.Header closeButton>
                    <Modal.Title>{title}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <p>{body}</p>
                    
                    {/* Gallery selector section - only shown if enabled */}
                    {showGallerySelector && (
                        <>
                            {isLoadingGalleries ? (
                                <div className="text-center my-3">
                                    <div className="spinner-border" role="status">
                                        <span className="visually-hidden">Loading galleries...</span>
                                    </div>
                                </div>
                            ) : galleries && galleries.length > 0 ? (
                                <div className="row mt-3">
                                    {galleries.map((gallery: Gallery) => (
                                        <div key={gallery._id} className="col-md-6 col-lg-4 mb-3">
                                            <div 
                                                className={`card h-100 ${selectedGalleryId === gallery._id ? 'border-primary' : ''}`}
                                                style={{ cursor: 'pointer' }}
                                                onClick={() => setSelectedGalleryId(gallery._id)}
                                            >
                                                <img 
                                                    src={gallery.imageUrl} 
                                                    className="card-img-top" 
                                                    alt={gallery.name}
                                                    style={{ height: '120px', objectFit: 'cover' }}
                                                />
                                                <div className="card-body d-flex flex-column">
                                                    <h6 className="card-title">
                                                        {gallery.name.length > 35 
                                                            ? gallery.name.substring(0, 35) + "..."
                                                            : gallery.name
                                                        }
                                                    </h6>
                                                    {gallery.description && (
                                                        <p className="card-text text-muted small">
                                                            {gallery.description.length > 35 
                                                                ? gallery.description.substring(0, 35) + "..."
                                                                : gallery.description
                                                            }
                                                        </p>
                                                    )}
                                                    {selectedGalleryId === gallery._id && (
                                                        <div className="mt-auto">
                                                            <span className="badge bg-primary">Selected</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-muted text-center mt-3">
                                    No galleries found. Create a new gallery first.
                                </p>
                            )}
                        </>
                    )}

                    {showVisibilitySelector && (
                        <div className="form-group mt-3">
                            <label htmlFor="visibilitySelect">Gallery Visibility</label>
                            <select
                                id="visibilitySelect"
                                className="form-control"
                                value={visibility}
                                onChange={(e) => setVisibility(e.target.value as "Public" | "Private")}
                            >
                                <option value="Public">Public</option>
                                <option value="Private">Private</option>
                            </select>
                        </div>
                    )}

                    
                    {err && <p className="text-center text-danger mt-3">{err}</p>}
                </Modal.Body>

                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <LoadingButton
                        variant="primary"
                        onClick={handleConfirmClick}
                        isLoading={isConfirming}
                        disabled={showGallerySelector ? (!selectedGalleryId || isLoadingGalleries) : false}
                    >
                        Confirm
                    </LoadingButton>
                </Modal.Footer>
            </Modal>
        </>
    )
}