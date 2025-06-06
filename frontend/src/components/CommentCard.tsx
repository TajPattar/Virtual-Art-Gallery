import { Comment } from "@/api/utils";
import { Card, CardSubtitle, CardText } from "react-bootstrap";
import UserLabel from "./UserLabel";

function CommentCard({ commentObj }: { commentObj: Comment }) {
  return (
    <Card className="mb-2">
      <CardSubtitle className="m-2">
        <UserLabel userId={commentObj.userId} />
      </CardSubtitle>
      <CardText className="m-2">
        <span>{commentObj.comment}</span>
      </CardText>
    </Card>
  )
}

export default CommentCard