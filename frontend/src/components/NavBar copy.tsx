import Nav from 'react-bootstrap/Nav'
import Navbar from 'react-bootstrap/Navbar'
import Container from 'react-bootstrap/Container'
import { useAppSelector, useAppDispatch } from '@/app/hooks'
import { selectCurrentUser, selectIsAuthenticated, userLoggedOut } from '@/features/auth/authslice'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { NavDropdown } from 'react-bootstrap'
import { useVerifyTokenQuery } from "@/features/auth/authApi"
import { useEffect } from 'react'

export const NavBar = () => {
  const currentUser = useAppSelector(selectCurrentUser)
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  // Verify token on every navbar mount when user is authenticated
  const { error, isError, isSuccess, data } = useVerifyTokenQuery(undefined, {
    skip: !isAuthenticated,
    refetchOnMountOrArgChange: true,
  })

  // Handle token expiration/verification failure
  useEffect(() => {
    if (isAuthenticated && isError) {
      console.log('Token verification failed:', error)
      // Token is invalid or expired, log user out
      dispatch(userLoggedOut())
      navigate('/login')
    }
  }, [isError, isAuthenticated, dispatch, navigate, error])

  // Alternative: Handle specific error status codes
  useEffect(() => {
    if (isAuthenticated && error) {
      // Check if it's a 401 (unauthorized) or 403 (forbidden) error
      if ('status' in error && (error.status === 401 || error.status === 403)) {
        console.log('Token expired or unauthorized')
        dispatch(userLoggedOut())
        navigate('/login')
      }
    }
  }, [error, isAuthenticated, dispatch, navigate])

  // lazy method to hide nav bar on gallery map pages
  const page = useLocation().pathname
  const isGalleryMap = page.includes("map")

  return (
    <div className={isGalleryMap? 'hiddenNav-container' : ""}>
      <div className={isGalleryMap? 'hiddenNav' : ""}>
      <Navbar collapseOnSelect expand="lg" bg="primary" data-bs-theme="dark">
        <Container>
          <Navbar.Brand as={Link} to="/" className="tw:bg-transparent">
            Virtual Art Gallery
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="responsive-navbar-nav" />
          <Navbar.Collapse id="responsive-navbar-nav">
            <Nav className="me-auto">
            </Nav>
            <Nav>
              <Nav.Link as={Link} to={`/`} eventKey={4} className="tw:ml-5">Platform Gallery</Nav.Link>
              <Nav.Link as={Link} to="/search" eventKey={5} className="tw:ml-5">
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
              </Nav.Link>
              {isAuthenticated && currentUser ? (
                <NavDropdown title={
                  <>
                    <img
                      className='rounded-circle'
                      src={currentUser.image}
                      width="30"
                      height="30"
                    />
                  </>
                }
                id="collapsible-nav-dropdown" className="tw:ml-5">
                  <NavDropdown.Item as={Link} to={`/users/${currentUser._id}/images`} eventKey={1}>Profile</NavDropdown.Item>
                  <NavDropdown.Item as={Link} to={`/upload`} eventKey={2}>Upload Images</NavDropdown.Item>
                  <NavDropdown.Item
                    onClick={() => {
                      dispatch(userLoggedOut());
                      navigate('/login')
                    }}
                    eventKey={3}
                  >
                    Logout
                  </NavDropdown.Item>
                </NavDropdown>
              ) : (
                <NavDropdown title="Login/Register" id="collapsible-nav-dropdown" className="tw:ml-5">
                  <NavDropdown.Item as={Link} to="/login" eventKey={1}>
                    Login
                  </NavDropdown.Item>
                  <NavDropdown.Item as={Link} to="/register" eventKey={2}>
                    Register
                  </NavDropdown.Item>
                </NavDropdown>
              )}
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
      </div>
    </div>
  )
}