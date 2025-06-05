import { useLocation } from 'react-router-dom'
import Nav from 'react-bootstrap/Nav'
import Navbar from 'react-bootstrap/Navbar'
import Container from 'react-bootstrap/Container'
import db from '@/api/mockdb2.json'

export const ProfileTabs = ({userId}:{userId:string}) => {
  const page = useLocation().pathname
  const userPage = `/users/${userId}`
  const user = db.users.find(u => u.id === parseInt(userId))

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
        <img src={user?.image} className='rounded-circle profile-pic-small'/>
        &nbsp;
        <h1 className=''>{user?.username}</h1>
      </div>
      <Navbar className="bg-body-tertiary">
      <Container>
        {/* <Navbar.Brand href={userPage + "/images"}>Images</Navbar.Brand> */}
          <Nav>
            {/* <div className="d-flex"> */}
              {/* <div className="flex-fill"> */}
                <Nav.Link href={userPage + "/images"} className={isActive(userPage + "/images")}>Images</Nav.Link>
              {/* </div> */}
            {/* </div> */}
            
            <Nav.Link href={userPage + "/galleries"} className={isActive(userPage + "/galleries")}>Galleries</Nav.Link>
            <Nav.Link href={userPage + "/favorites"} className={isActive(userPage + "/favorites")}>Favourites</Nav.Link>
            <Nav.Link href={userPage + "/profile"} className={isActive(userPage + "/profile")}>Profile</Nav.Link>
          </Nav>
      </Container>
    </Navbar>
    </>
  )
}