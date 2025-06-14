
import Nav from 'react-bootstrap/Nav'
import Navbar from 'react-bootstrap/Navbar'
import Container from 'react-bootstrap/Container'
import { useAppSelector, useAppDispatch } from '@/app/hooks'
import { selectCurrentUsername } from '@/features/auth/authslice'
import { selectUserById } from '@/features/users/usersslice'
import { Link, useNavigate } from 'react-router-dom'
import { userLoggedIn } from '@/features/auth/authslice'

export const NavBar = () => {
  const currentUser = useAppSelector(selectCurrentUsername)
  const dispatch = useAppDispatch()
  const user = useAppSelector(state => selectUserById(state, Number(currentUser)))
  const navigate = useNavigate()

  // ref: https://react-bootstrap.netlify.app/docs/components/navbar/
  return (
    <>
    <Navbar expand="lg" className="bg-body-tertiary">
      <Container>
        <Navbar.Toggle aria-controls="basic-navbar-nav"/>
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto d-flex align-items-center">
            <Link to={`/`}>Platform Gallery</Link>
            {user &&
            <>
            <Link to={`/users/${currentUser}/images`}>Profile</Link>
            <Link to={`/upload`}>Upload Images</Link>
            <button 
              onClick={() => {
                dispatch(userLoggedIn({ user: null }));
                navigate('/login')
              }} 
            >
              Logout
            </button>
            </>
            }
            {!user && 
            <>
            <Link to={'/login'}>Login</Link>
            <Link to={'/register'}>Register</Link>
            </>
            }
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
    </>
  )
}