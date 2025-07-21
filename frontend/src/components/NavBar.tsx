import Nav from 'react-bootstrap/Nav'
import Navbar from 'react-bootstrap/Navbar'
import Container from 'react-bootstrap/Container'
import { useAppSelector, useAppDispatch } from '@/app/hooks'
import { selectCurrentUser, selectIsAuthenticated, userLoggedOut } from '@/features/auth/authslice'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { NavDropdown } from 'react-bootstrap'
import { useLazyVerifyTokenQuery } from "@/features/auth/authApi"
import { useEffect } from 'react'
import { useLogoutMutation } from '@/features/auth/authApi'

export const NavBar = () => {
  const currentUser = useAppSelector(selectCurrentUser)
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()

  // Use lazy query for token verification
  const [verifyToken] = useLazyVerifyTokenQuery()

  // Trigger token verification on every route change when user is authenticated
  useEffect(() => {
    if (isAuthenticated) {
      verifyToken()
        .unwrap()
        .then(() => {
          // Token is valid, continue
          console.log('Token verified successfully')
        })
        .catch((error) => {
          // Token verification failed - the baseQueryWithAuth will handle logout and navigation
          console.log('Token verification failed:', error)
        })
    }
  }, [location.pathname, isAuthenticated, verifyToken, currentUser])

  // lazy method to hide nav bar on gallery map pages
  const page = useLocation().pathname
  const isGalleryMap = page.includes("map")

  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();
  const handleLogout = async () => {
    try {
      await logout().unwrap();
      dispatch(userLoggedOut());
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
      dispatch(userLoggedOut());
      navigate('/login');
    }
  };

  return (
    <div className={isGalleryMap? 'hiddenNav-container' : ""}>
      <div className={isGalleryMap? 'hiddenNav' : ""}>
      <Navbar collapseOnSelect expand="lg" bg="primary" data-bs-theme="dark">
        <Container>
          <Navbar.Brand as={Link} to="/" className="tw:bg-transparent NavBar-Virtual-Art-Gallery-Button">
            Virtual Art Gallery
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="responsive-navbar-nav" />
          <Navbar.Collapse id="responsive-navbar-nav">
            <Nav className="me-auto">
            </Nav>
            <Nav>
              {isAuthenticated && currentUser ? (
                <>
                <Nav.Link as={Link} to={`/users/${currentUser._id}/galleries`} eventKey={6} className="tw:ml-5 NavBar-My-Galleries-Button-Within-Dropdown-Menu">My Galleries</Nav.Link>
                <Nav.Link as={Link} to={`/upload`} eventKey={7} className="tw:ml-5 NavBar-Upload-Images-Button-Within-Dropdown-Menu">Upload Images</Nav.Link>
                </>
              ) : null }
              <Nav.Link as={Link} to="/search" eventKey={5} className="tw:ml-5 NavBar-Search-Button-Within-Dropdown-Menu">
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
                    {/* {` ${currentUser.username}`} */}
                  </>
                }
                id="collapsible-nav-dropdown" className="tw:ml-5 NavBar-Profile-Button-Within-Dropdown-Menu">
                  <NavDropdown.Item as={Link} to={`/users/${currentUser._id}/images`} eventKey={1}>Profile</NavDropdown.Item>
                  <NavDropdown.Item
                    onClick={handleLogout}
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