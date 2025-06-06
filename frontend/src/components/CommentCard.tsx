import { Comment } from "@/api/utils";
import { Card, CardSubtitle, CardText } from "react-bootstrap";
import UserLabel from "./UserLabel";

function CommentCard({ commentObj }: { commentObj: Comment }) {
  return (
    <Card className="mb-2 tw:-mx-5">
      <CardSubtitle>
        <UserLabel userId={commentObj.userId} />
      </CardSubtitle>
      <CardText>
        <span>{commentObj.comment}</span>
      </CardText>
    </Card>
  )
}

export default CommentCard