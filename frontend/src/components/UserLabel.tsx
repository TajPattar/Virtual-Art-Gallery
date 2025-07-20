import { toStaticUrl } from "@/api/urls";
import { isUser, type User } from "@/features/userImages/imagesTypes";
import { useMemo } from "react";
import { Image, Stack } from "react-bootstrap";
import { Link } from "react-router-dom";

//function UserLabel({ userId onClick }: { userId: User }) {
function UserLabel({ userId, onClick }: { userId: User, onClick?: (e: React.MouseEvent) => void }) {
  // TODO: note: parent component should fetch the user object, not here
  // TODO: when deleting a user, make sure everything else is deleted so this never shows

    const handleClick = (e: React.MouseEvent) => {
        if (onClick) {
            e.preventDefault();
            onClick(e);
        }
    };

  return (
    <>
      <Stack direction="horizontal" className="">
        <Link to={`/users/${userId._id}/images`} onClick={handleClick}>
          <Image roundedCircle src={toStaticUrl(userId.image)} className="tw:w-8 tw:h-8 tw:object-cover" />
          <span className="tw:ml-2">{userId.username}</span>
        </Link>
      </Stack>
    </>
  )
}

export default UserLabel