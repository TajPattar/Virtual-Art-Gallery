import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import Container from 'react-bootstrap/Container';
import { useAppSelector, useAppDispatch } from '@/app/hooks';
import { selectCurrentUsername } from '@/features/auth/authslice';
import { selectUserById } from '@/features/users/usersslice';
import { Link, useNavigate } from 'react-router-dom';
import { userLoggedIn } from '@/features/auth/authslice';
import { useState } from 'react';

export const NavBar = () => {
  const currentUser = useAppSelector(selectCurrentUsername);
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => selectUserById(state, Number(currentUser)));
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState<boolean>(false);

  const handleMouseEnter = () => {
    setExpanded(true);
  };

  const handleMouseLeave = () => {
    setExpanded(false);
  };

  // ref: https://react-bootstrap.netlify.app/docs/components/navbar/
  return (
    <Navbar expand="sm" className="bg-body-tertiary">
      <Container>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse
          id="basic-navbar-nav"
          className={`navbar ${expanded && "expanded"}`}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          {expanded && (
            <Nav className="me-auto d-flex vw-100 align-items-center">
              <Link to={`/`} className='me-2'>Home</Link>
              {user &&
                <>
                  <Link to={`/users/${currentUser}/images`} className='me-2'>Profile</Link>
                  <Link to={`/upload`} className='me-2'>Upload Images</Link>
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
                  <Link to={'/login'} className='me-2'>Login</Link>
                  <Link to={'/register'}>Register</Link>
                </>
              }
            </Nav>
          )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};
