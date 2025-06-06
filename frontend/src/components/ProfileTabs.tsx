import { useLocation } from 'react-router-dom'
import Nav from 'react-bootstrap/Nav'
import Navbar from 'react-bootstrap/Navbar'
import Container from 'react-bootstrap/Container'
import { type User } from '@/api/utils'
import { Link } from 'react-router-dom'

export const ProfileTabs = ({user}:{user:User}) => {
  const page = useLocation().pathname
  const userPage = `/users/${user.id}`

  function isActive(pageName:string){
    if (pageName === page) {
      return "activeTab"
    }
    return ""
  }

  // ref: https://react-bootstrap.netlify.app/docs/components/navbar/
  return (
    <>
      <div className='jumbotron d-flex align-items-center'>
        <img src={user.image} className='rounded-circle profile-pic-small'/>
        &nbsp;
        <h1 className=''>{user.username}</h1>
      </div>
      <Navbar className="bg-body-tertiary">
      <Container>
        {/* <Navbar.Brand href={userPage + "/images"}>Images</Navbar.Brand> */}
          <Nav>
            <Link to={userPage + "/images"} className={isActive(userPage + "/images")}>Images</Link>
            <Link to={userPage + "/galleries"} className={isActive(userPage + "/galleries")}>Galleries</Link>
            <Link to={userPage + "/favorite-images"} className={isActive(userPage + "/favorite-images")}>Favorite Images</Link>
            <Link to={userPage + "/favorite-galleries"} className={isActive(userPage + "/favorite-galleries")}>Favorite Galleries</Link>
            <Link to={userPage + "/profile"} className={isActive(userPage + "/profile")}>Profile</Link>
            {/* <Nav.Link href={userPage + "/images"} className={isActive(userPage + "/images")}>Images</Nav.Link> */}
            {/* <Nav.Link href={userPage + "/galleries"} className={isActive(userPage + "/galleries")}>Galleries</Nav.Link>
            <Nav.Link href={userPage + "/favorites"} className={isActive(userPage + "/favorites")}>Favourites</Nav.Link>
            <Nav.Link href={userPage + "/profile"} className={isActive(userPage + "/profile")}>Profile</Nav.Link> */}
          </Nav>
      </Container>
    </Navbar>
    </>
  )
}