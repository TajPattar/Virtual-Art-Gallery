import { Button, Card, FloatingLabel, Form } from "react-bootstrap";
import CommentCard from "./CommentCard";
import { useState } from "react";
import { Comment } from "@/features/userImages/imagesTypes";

// TODO: refactor comments list to let the parent handle the authentication/permissions

function CommentsList({ isAuthenticated, currentUserId, comments, onAddComment, entityId }:
  { isAuthenticated: boolean, currentUserId: string | null, comments: Comment[], onAddComment: (entityId: string, comment: { userId: string, comment: string }) => void, entityId: string }) {
  const [comment, setComment] = useState("")

  const handleComment = () => {
    if (!currentUserId || comment === "") return

    // call server endpoint to submit a comment
    // on success response, update the comment locally
    setComment("")
    const commentPayload = {
      userId: currentUserId,
      comment: comment
    }
    // entityId is of Comment.id or Gallery.id
    onAddComment(entityId, commentPayload)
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
            <Button variant="primary" className="my-2" onClick={handleComment}>Comment</Button>
          </>
          :
          <p>Please login to comment.</p>}
        {comments.map((commentObj, index) => (
          <CommentCard key={index} commentObj={commentObj} />
        ))}
      </Card.Body>
    </Card>
  )
}

export default CommentsList
