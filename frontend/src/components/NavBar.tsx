import Nav from 'react-bootstrap/Nav'
import Navbar from 'react-bootstrap/Navbar'
import Container from 'react-bootstrap/Container'
import { useAppSelector, useAppDispatch } from '@/app/hooks'
import { selectCurrentUsername } from '@/features/auth/authslice'
import { selectUserById } from '@/features/users/usersslice'
import { Link, useNavigate } from 'react-router-dom'
import { userLoggedIn } from '@/features/auth/authslice'
import { NavDropdown, Offcanvas } from 'react-bootstrap'
import { useRef } from 'react'

export const NavBar = () => {
  const toggleRef = useRef<HTMLButtonElement>(null)
  const currentUser = useAppSelector(selectCurrentUsername)
  const dispatch = useAppDispatch()
  const user = useAppSelector(state => selectUserById(state, Number(currentUser)))
  const navigate = useNavigate()

  const closeCanvas = () => {
    toggleRef.current?.click()
  }

  // ref: https://react-bootstrap.netlify.app/docs/components/navbar/
  return (
    <>
      <Navbar expand="lg" bg="primary" data-bs-theme="dark" collapseOnSelect>
        <Container>
          <Navbar.Brand as={Link} to="/" style={{ backgroundColor: "rgba(255,255,255,0)" }}>
            Virtual Art Gallery
          </Navbar.Brand>
          <Navbar.Toggle ref={toggleRef} aria-controls="offcanvasNavbar-expand-lg" />
          <Navbar.Offcanvas id="offcanvasNavbar-expand-lg">
            <Offcanvas.Header>
              <Offcanvas.Title>Virtual Art Gallery</Offcanvas.Title>
            </Offcanvas.Header>
            <Offcanvas.Body>
              <Nav>
                <Nav.Link as={Link} to={`/`} onClick={closeCanvas}>Platform Gallery</Nav.Link>
                <Nav.Link as={Link} to="/search" onClick={closeCanvas}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    fill="currentColor"
                    className="bi bi-search"
                    viewBox="0 0 20 20"
                  >
                    <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
                  </svg>
                  Search
                </Nav.Link>
                {user &&
                  <NavDropdown title={
                    <>
                      <img
                        className='rounded-circle'
                        src={user.image}
                        width="30"
                        height="30"
                      />
                      {` ${user.username}`}
                    </>
                  }>
                    <NavDropdown.Item as={Link} to={`/users/${currentUser}/images`} onClick={closeCanvas}>Profile</NavDropdown.Item>
                    <NavDropdown.Item as={Link} to={`/upload`} onClick={closeCanvas}>Upload Images</NavDropdown.Item>
                    <NavDropdown.Item
                      onClick={() => {
                        dispatch(userLoggedIn({ user: null }));
                        navigate('/login')
                        closeCanvas()
                      }}
                    >
                      Logout
                    </NavDropdown.Item>
                  </NavDropdown>
                }
                {!user &&
                  <NavDropdown title="Login/Register">
                    <NavDropdown.Item as={Link} to="/login" onClick={closeCanvas}>
                      Login
                    </NavDropdown.Item>
                    <NavDropdown.Item as={Link} to="/register" onClick={closeCanvas}>
                      Register
                    </NavDropdown.Item>
                  </NavDropdown>
                }
              </Nav>
            </Offcanvas.Body>
          </Navbar.Offcanvas>
        </Container>
      </Navbar>
    </>
  )
}
