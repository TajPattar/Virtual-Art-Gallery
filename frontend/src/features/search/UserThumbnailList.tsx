import { User } from "../userImages/imagesTypes"
import UserThumbnail from "./UserThumbnail"

function UserThumbnailList({ userThumbnails }: { userThumbnails: User[] }) {
  // https://getbootstrap.com/docs/5.0/layout/grid/
  return (
    <div className="row g-3 row-cols-1 row-cols-md-2 row-cols-lg-3 row-cols-xl-4">
      {userThumbnails.map(user => (
        <div className="col" key={user._id}>
          <UserThumbnail user={user} />
        </div>
      ))}
    </div>
  )
}

export default UserThumbnailList