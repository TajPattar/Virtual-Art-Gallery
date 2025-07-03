import { useAppSelector } from "@/app/hooks";
import { RootState } from "@/app/store";
import { selectUserById } from "@/features/auth/authslice";
import { useMemo } from "react";
import { Image, Stack } from "react-bootstrap";
import { Link } from "react-router-dom";

function UserLabel({ userId }: { userId: string }) {
  const userObj = useAppSelector((state: RootState) => selectUserById(state, userId))

  // TODO: when deleting a user, make sure everything else is deleted so this never shows
  if (!userObj) return <span>Invalid user</span>

  const userSubset = ({ _id, username, image }: { _id: string, username: string, image: string }) => ({ _id, username, image })

  const user = useMemo(() => {
    return userSubset(userObj)
  }, [userObj._id, userObj.username, userObj.image])

  return (
    <>
      {/* TODO: replace with user photo and username */}
      <Stack direction="horizontal" className="">
        <Link to={`/users/${user._id}/images`}>
          <Image roundedCircle src={user.image} className="tw:w-8 tw:h-8 tw:object-cover" />
          <span className="tw:ml-2">{user.username}</span>
        </Link>
      </Stack>
    </>
  )
}

export default UserLabel