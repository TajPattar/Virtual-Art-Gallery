import { Comment } from "@/api/utils";
import { Card, CardSubtitle, CardText, Image, Stack } from "react-bootstrap";

function CommentCard({ commentObj }: { commentObj: Comment }) {
  return (
    <Card className="mb-2">
      <CardSubtitle className="m-2">
        {/* TODO: replace with user photo and username */}
        <Stack direction="horizontal" className="">
          <Image roundedCircle src="/mockImage.jpg" className="tw:w-8" />
          <span className="tw:ml-2">{commentObj.userId}</span>
        </Stack>
      </CardSubtitle>
      <CardText className="m-2">
        <span>{commentObj.comment}</span>
      </CardText>
    </Card>
  )
}

export default CommentCard