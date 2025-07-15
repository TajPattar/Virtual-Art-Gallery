import { Card, CardSubtitle, CardText } from "react-bootstrap";
import UserLabel from "./UserLabel";
import { Comment, User } from "@/features/userImages/imagesTypes";
import { useDeleteCommentFromImageMutation } from "@/features/userImages/imagesApi";
import LoadingButton from "./buttons/LoadingButton";

function CommentCard({commentObj,currentUserId,onDelete, isDeleting, }: { commentObj: Comment; currentUserId: string | null; onDelete?: (commentId: string) => void;  isDeleting?: boolean;}) {
    const [deleteComment, { isLoading }] = useDeleteCommentFromImageMutation();

    const handleDelete = () => {
        if (onDelete) {
            onDelete(commentObj._id);
        }
    };

    const isOwner = currentUserId && currentUserId === (commentObj.userId as User)?._id;
    const showDeleteButton = onDelete && isOwner;

    return (
    <Card className="mb-2">
        <Card.Body>
      <CardSubtitle>
        <UserLabel userId={commentObj.userId as User} />
      </CardSubtitle>
      <CardText>
        <span className="tw:whitespace-pre-wrap">{commentObj.comment}</span>
      </CardText>
            {showDeleteButton && (
                <LoadingButton
                    variant="outline-danger"
                    size="sm"
                    className="mt-2"
                    onClick={handleDelete}
                    isLoading={isDeleting || false}
                >
                    Delete
                </LoadingButton>
            )}
        </Card.Body>
    </Card>
  )
}

export default CommentCard