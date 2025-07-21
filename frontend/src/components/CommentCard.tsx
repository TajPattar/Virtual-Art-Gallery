import { Card, CardSubtitle, CardText, Modal } from "react-bootstrap";
import UserLabel from "./UserLabel";
import { Comment, User } from "@/features/userImages/imagesTypes";
import LoadingButton from "./buttons/LoadingButton";
import { useState } from "react";
import { TimeWrapper } from "./TimeWrapper";

function CommentCard({ commentObj, currentUserId, onDelete, isDeleting, }:
    { commentObj: Comment; currentUserId: string | null; onDelete?: (commentId: string) => Promise<void>; isDeleting?: boolean; }) {

    // https://christopher-dent.medium.com/adding-a-delete-confirmation-to-your-react-app-55221701daa6

    const [showConfirm, setShowConfirm] = useState(false);

    const handleClose = () => setShowConfirm(false);
    const handleShow = () => setShowConfirm(true);

    const handleDelete = async () => {
        if (onDelete) {
            await onDelete(commentObj._id);
        }
        handleClose();
    };

    const isOwner = currentUserId && currentUserId === (commentObj.userId as User)?._id;
    const showDeleteButton = onDelete && isOwner;


    return (
        <>
            <Card className="mb-2 p-1 px-2">
                <Card.Body>
                    <div className="d-flex justify-content-between">
                        <TimeWrapper date={commentObj.createdAt}>
                            <UserLabel userId={commentObj.userId as User} />
                        </TimeWrapper>
                        <div>
                            {showDeleteButton && (
                                <LoadingButton
                                    variant="outline-danger"
                                    size="sm"
                                    onClick={handleShow}
                                >
                                    Delete
                                </LoadingButton>
                            )}
                        </div>
                    </div>
                    <CardText className="mt-1 tw:pl-10">
                        <span className="tw:whitespace-pre-wrap">{commentObj.comment}</span>
                    </CardText>

                </Card.Body>
            </Card>
            <Modal show={showConfirm} onHide={handleClose} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Confirm Deletion</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    This action will permanently delete your comment. Are you sure you want to delete?
                </Modal.Body>
                <Modal.Footer>
                    <LoadingButton variant="secondary" onClick={handleClose}>
                        Cancel
                    </LoadingButton>
                    <LoadingButton
                        variant="danger"
                        onClick={handleDelete}
                        isLoading={isDeleting}
                    >
                        Confirm Delete
                    </LoadingButton>
                </Modal.Footer>
            </Modal>
        </>
    );
}

export default CommentCard