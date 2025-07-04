import { toStaticUrl } from "@/api/urls";
import { isUser, type User } from "@/features/userImages/imagesTypes";
import { Image, Stack } from "react-bootstrap";
import { Link } from "react-router-dom";

// note: parent component should fetch the user object, not here
function UserLabel({ userId }: { userId: User | string }) {

  if (!isUser(userId)) {
    return (
      <div>
        You should fetch and populate the User in parent component
      </div>
    )
  }

  return (
    <>
      <Stack direction="horizontal" className="">
        <Link to={`/users/${userId._id}/images`}>
          <Image roundedCircle src={toStaticUrl(userId.image)} className="tw:w-8 tw:h-8 tw:object-cover" />
          <span className="tw:ml-2">{userId.username}</span>
        </Link>
      </Stack>
    </>
  )
}

export default UserLabel