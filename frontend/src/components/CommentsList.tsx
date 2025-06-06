import { Button, Card, CardSubtitle, CardText, FloatingLabel, Form, Image, Stack } from "react-bootstrap";
import { Image as imageObj } from "@/api/utils";
import CommentCard from "./CommentCard";
import { useState } from "react";
import { addCommentToImage } from "@/features/userImages/imagesslice";
import { useAppDispatch } from "@/app/hooks";

function CommentsList({ isAuthenticated, image, currentUser }: { isAuthenticated: boolean, image: imageObj, currentUser: string | null }) {
  const [comment, setComment] = useState("")
  const dispatch = useAppDispatch()

  const handleComment = () => {
    if (!isAuthenticated || !currentUser || comment === "") return

    // call server endpoint to submit a comment
    // on success response, update the comment locally
    setComment("")
    const payload = {
      imageId: image.id,
      comment: { userId: parseInt(currentUser), comment: comment }
    }
    // get error? or only for server request?
    dispatch(addCommentToImage(payload))
  }

  return (
    <Card className="mb-5">
      <Card.Body>
        <Card.Title>
          Comments:
        </Card.Title>

        {isAuthenticated ?
          <>
            <FloatingLabel label="Add comment...">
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
        {image.comments.map((commentObj, index) => (
          <CommentCard key={index} commentObj={commentObj} />
        ))}
      </Card.Body>
    </Card>
  )
}

export default CommentsList
