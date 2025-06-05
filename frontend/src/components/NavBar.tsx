
import Nav from 'react-bootstrap/Nav'
import Navbar from 'react-bootstrap/Navbar'
import Container from 'react-bootstrap/Container'
import { useAppSelector } from '@/app/hooks'
import db from '@/api/mockdb2.json'
import { selectCurrentUsername } from '@/features/auth/authslice'

export const NavBar = () => {
  const currentUser = useAppSelector(selectCurrentUsername)
  const user = db.users.find(u => u.id.toString() === currentUser)

  // ref: https://react-bootstrap.netlify.app/docs/components/navbar/
  return (
    <>
    <Navbar expand="lg" className="bg-body-tertiary">
      <Container>
        {/* <Navbar.Brand href="#home">React-Bootstrap</Navbar.Brand> */}
        <Navbar.Toggle aria-controls="basic-navbar-nav"/>
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto d-flex align-items-center">
            {user &&
            <Nav.Link href={`/users/${currentUser}/images`}>
              {/* <img src={user?.image} className='profilePic' style={{height:'2.5rem', width:'2.5rem', padding:0}}/> */}
              Profile
            </Nav.Link>
            }
            <Nav.Link href="/">Home</Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
    </>
  )
}