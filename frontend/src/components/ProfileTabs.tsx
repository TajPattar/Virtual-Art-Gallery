import { useLocation } from 'react-router-dom'
import Nav from 'react-bootstrap/Nav'
import Navbar from 'react-bootstrap/Navbar'
import Container from 'react-bootstrap/Container'
import { type User } from '@/api/utils'
import { Link } from 'react-router-dom'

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
      <Container>
        <div className='jumbotron d-flex tw:bg-green-500'>
          {/* <img src={user.image} className='rounded-circle profile-pic-small img-fluid' /> */}
          <img src={user.image} className='tw:rounded-full tw:object-cover tw:aspect-square tw:max-w-full tw:md:w-36 tw:md:h-36 tw:w-20 tw:h-20 m-2' />
          <div className='ms-2'>
            <h1 className=''>
              {user.username}
            </h1>
            <div className='tw:line-clamp-3 tw:md:line-clamp-4'>
              {user.bio}
            </div>
          </div>
        </div>
      </Container>
      <Navbar className="tw:bg-red-500">
        <Container className="tw:bg-yellow-500">
          <Nav>
            <Link to={userPage + "/images"} className={isActive(userPage + "/images")}>Images</Link>
            <Link to={userPage + "/galleries"} className={isActive(userPage + "/galleries")}>Galleries</Link>
            <Link to={userPage + "/favorite-images"} className={isActive(userPage + "/favorite-images")}>Liked Images</Link>
            <Link to={userPage + "/favorite-galleries"} className={isActive(userPage + "/favorite-galleries")}>Liked Galleries</Link>
            <Link to={userPage + "/platform-images"} className={isActive(userPage + "/platform-images")}>Images in Platform Gallery</Link>
            <Link to={userPage + "/profile"} className={isActive(userPage + "/profile")}>Profile</Link>
          </Nav>
        </Container>
      </Navbar>
    </>
  )
}