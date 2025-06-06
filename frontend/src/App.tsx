import './App.css'
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Link,
} from "react-router-dom";
import Home from './Home';
import ImagePage from './ImagePage';
import 'bootstrap/dist/css/bootstrap.min.css';
import './tailwind.css'

import { useAppDispatch } from './app/hooks';
import { userLoggedIn } from './features/auth/authslice';

import IndivdualGalleryPageUserLoggedIn from "./pages/IndivdualGalleryPageUserLoggedIn";
import IndivdualGalleryPageUserLoggedOut from "./pages/IndivdualGalleryPageUserLoggedOut";
import EditGalleryDetailsPage from "./pages/EditGalleryDetailsPage";

import Login from './features/auth/Login';
import Register from './features/auth/Register';

function App() {
  const dispatch = useAppDispatch()

  return (
    <>
    <Router>
      <div>
        {/* Testing purposes */}
        <Link to="/" className='m-2'>Home</Link>
        <Link to="/images/1" className='m-2'>Image 1</Link>
        <Link to="/images/2" className='m-2'>Image 2</Link>
        <Link to="/images/3" className='m-2'>Non-existent Image</Link>
        <button onClick={() => dispatch(userLoggedIn({ user: "1" }))} className='m-2'>Switch to user 1</button>
        <button onClick={() => dispatch(userLoggedIn({ user: "2" }))} className='m-2'>Switch to user 2</button>
        <button onClick={() => dispatch(userLoggedIn({ user: null }))} className='m-2'>Switch to user null</button>
      </div>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/images/:imageId" element={<ImagePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/IndivdualGalleryPageUserLoggedOut" element={<IndivdualGalleryPageUserLoggedOut />} />
        <Route path="/IndivdualGalleryPageUserLoggedIn" element={<IndivdualGalleryPageUserLoggedIn />} />
        <Route path="/EditGalleryDetailsPage" element={<EditGalleryDetailsPage />} />
      </Routes>
    </Router>
    </>
  )

}

export default App;
