import { User } from "../userImages/imagesTypes"
import { Card, Image } from "react-bootstrap"
import { Link } from "react-router-dom"

function UserThumbnail({ user }: { user: User }) {

  return (
    <Link to={`/users/${user._id}/images`}>
      <Card className="h-100">
        <Card.Body>
          <div className="d-flex flex-column flex-md-row align-items-center">
            <div className="overflow-hidden flex-shrink-0 me-md-3 mb-2 mb-md-0" style={{ width: 110, height: 110 }}>
              <Image roundedCircle src={user.image} className="object-fit-cover w-100 h-100" loading="lazy" />
            </div>
            <span className="text-truncate fw-bold"
              style={{ maxWidth: "150px" }}>{user.username}</span>
          </div>
        </Card.Body>
      </Card>
    </Link>
  )
}

export default UserThumbnail
