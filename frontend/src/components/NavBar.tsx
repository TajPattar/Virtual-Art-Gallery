import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import Container from 'react-bootstrap/Container';
import { useAppSelector, useAppDispatch } from '@/app/hooks';
import { selectCurrentUsername } from '@/features/auth/authslice';
import { selectUserById } from '@/features/users/usersslice';
import { Link, useNavigate } from 'react-router-dom';
import { userLoggedIn } from '@/features/auth/authslice';
import { Offcanvas } from 'react-bootstrap';

export const NavBar = () => {
  const currentUser = useAppSelector(selectCurrentUsername);
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => selectUserById(state, Number(currentUser)));
  const navigate = useNavigate();

  // ref: https://react-bootstrap.netlify.app/docs/components/navbar/
  return (
    <Navbar expand={false} className="bg-body-tertiary">
      <Container>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Offcanvas id="offcanvasNavbar" placement="start">
          <Offcanvas.Body>
            <Nav className="me-auto d-flex align-items-center sideNavBar">
              <Link to={`/`} className="navbar-link mb-2">Home</Link>
                              <Link to="/search">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-search" viewBox="0 0 16 16">
                  <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
                </svg>
                Search
              </Link>
              {user &&
                <>
                <Link to={`/users/${currentUser}/images`} className="navbar-link mb-2">Profile</Link>
                <Link to={`/upload`} className="navbar-link">Upload Images</Link>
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
                <Link to={'/login'} className="navbar-link">Login</Link>
                <Link to={'/register'} className="navbar-link">Register</Link>
                </>
              }
            </Nav>
          </Offcanvas.Body>
        </Navbar.Offcanvas>
      </Container>
    </Navbar>
  );
};
