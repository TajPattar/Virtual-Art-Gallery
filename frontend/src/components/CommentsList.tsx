import { Button, Card, FloatingLabel, Form } from "react-bootstrap";
import CommentCard from "./CommentCard";
import { useState } from "react";
import { Comment } from "@/features/userImages/imagesTypes";
import LoadingButton from "./buttons/LoadingButton";

// TODO: refactor comments list to let the parent handle the authentication/permissions

function CommentsList({ isAuthenticated, currentUserId, comments, onAddComment, entityId, isAddingComment, onDeleteComment, isDeletingComment }:
  {
    isAuthenticated: boolean,
    currentUserId: string | null,
    comments: Comment[],
    onAddComment: (entityId: string, comment: { userId: string, comment: string }) => Promise<void>,
    entityId: string,
    isAddingComment?: boolean
    onDeleteComment?: (commentId: string) => Promise<void>;
    isDeletingComment?: boolean;
  }) {
  const [comment, setComment] = useState("")

  const handleComment = async () => {
    if (!currentUserId || comment === "") return

    const commentPayload = {
      userId: currentUserId,
      comment: comment
    }
    // entityId is of Comment.id or Gallery.id
    await onAddComment(entityId, commentPayload)
    setComment("")
  }

  return (
    <Card className="mb-5 p-1">
      <Card.Body>
        <Card.Title>
          Comments:
        </Card.Title>

        {isAuthenticated ?
          <>
            <FloatingLabel label="Add comment..." className="">
              <Form.Control
                as="textarea"
                placeholder="Leave a comment here"
                style={{ height: '100px' }}
                value={comment}
                onChange={e => setComment(e.target.value)} />
            </FloatingLabel>
            <LoadingButton variant="primary" className="my-2" onClick={handleComment} isLoading={isAddingComment}>
              Comment
            </LoadingButton>
          </>
          :
          <p>Please login to comment.</p>}
        {comments.map((commentObj, index) => (
         // <CommentCard key={index} commentObj={commentObj} />
            <CommentCard
                key={commentObj._id}
                commentObj={commentObj}
                currentUserId={currentUserId}
                onDelete={onDeleteComment}
                isDeleting={isDeletingComment}
            />
        ))}
      </Card.Body>
    </Card>
  )
}

export default CommentsList
