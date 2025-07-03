import { Card, CardSubtitle, CardText } from "react-bootstrap";
import UserLabel from "./UserLabel";
import { Comment } from "@/features/userImages/imagesTypes";

function CommentCard({ commentObj }: { commentObj: Comment }) {
  return (
    <Card className="mb-2">
      <CardSubtitle>
        <UserLabel userId={commentObj.userId} />
      </CardSubtitle>
      <CardText>
        <span className="tw:whitespace-pre-wrap">{commentObj.comment}</span>
      </CardText>
    </Card>
  )
}

export default CommentCard