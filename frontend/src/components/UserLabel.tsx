import { useAppSelector } from "@/app/hooks";
import { RootState } from "@/app/store";
import { selectUserById } from "@/features/auth/authslice";
import { useMemo } from "react";
import { Image, Stack } from "react-bootstrap";
import { Link } from "react-router-dom";

function UserLabel({ userId }: { userId: number }) {
  const userObj = useAppSelector((state: RootState) => selectUserById(state, userId))

  // TODO: when deleting a user, make sure everything else is deleted so this never shows
  if (!userObj) return <span>Invalid user</span>

  const userSubset = ({ id, username, image }: { id: number, username: string, image: string }) => ({ id, username, image })

  const user = useMemo(() => {
    return userSubset(userObj)
  }, [userObj.id, userObj.username, userObj.image])

  return (
    <>
      <Link to={`/users/${userId}/profile`}>
        {/* TODO: replace with user photo and username */}
        <Stack direction="horizontal" className="">
          <Image roundedCircle src={user.image} className="tw:w-8" />
          <span className="tw:ml-2">{user.username}</span>
        </Stack>
      </Link>
    </>
  )
}

export default UserLabel