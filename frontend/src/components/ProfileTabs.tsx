import { useLocation } from 'react-router-dom'
import Nav from 'react-bootstrap/Nav'
import Navbar from 'react-bootstrap/Navbar'
import Container from 'react-bootstrap/Container'
import { type User } from '@/api/utils'
import { Link } from 'react-router-dom'
import ProfileHeader from './ProfileHeader'

export const ProfileTabs = ({ user }: { user: User }) => {
  const page = useLocation().pathname
  const userPage = `/users/${user.id}`

  function isActive(pageName: string) {
    if (pageName === page) {
      return "activeTab"
    }
    return ""
  }

  // ref: https://react-bootstrap.netlify.app/docs/components/navbar/
  return (
    <>
      <ProfileHeader user={user} />
      <Navbar className="tw:bg-red-500">
        <Container className="tw:bg-yellow-500">
          <Nav>
            <Link to={userPage + "/images"} className={isActive(userPage + "/images")}>Images</Link>
            <Link to={userPage + "/galleries"} className={isActive(userPage + "/galleries")}>Galleries</Link>
            <Link to={userPage + "/favorite-images"} className={isActive(userPage + "/favorite-images")}>Liked Images</Link>
            <Link to={userPage + "/favorite-galleries"} className={isActive(userPage + "/favorite-galleries")}>Liked Galleries</Link>
            <Link to={userPage + "/platform-images"} className={isActive(userPage + "/platform-images")}>Images in Platform Gallery</Link>
            <Link to={userPage + "/about"} className={isActive(userPage + "/about")}>About</Link>
          </Nav>
        </Container>
      </Navbar>
    </>
  )
}