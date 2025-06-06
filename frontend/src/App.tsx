import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom'
import { AllFavouriteImagesPage } from './features/userFavourites/AllFavouriteImagesPage';
import { AllFavouriteGalleriesPage } from './features/userFavourites/AllFavouriteGalleriesPage';
import { AllImagesPage } from './features/userImages/AllImagesPage';
import { AllGalleriesPage } from './features/userGalleries/AllGalleriesPage';
import { NavBar } from './components/NavBar';
import Home from './Home';
import ImagePage from './ImagePage';
import './App.css'
import { UserProfile } from './features/users/UserProfile'
import { ImageUpload } from './components/ImageUpload'
import 'bootstrap/dist/css/bootstrap.min.css';
import PersonalGallery from './PersonalGallery';
import PlatformWideGallery from './PlatformWideGallery';
import EditPersonalGallery from './EditPersonalGallery';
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
      <div className='sideNavBar'>
        <NavBar />
      </div>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/IndivdualGalleryPageUserLoggedOut" element={<IndivdualGalleryPageUserLoggedOut />} />
        <Route path="/IndivdualGalleryPageUserLoggedIn" element={<IndivdualGalleryPageUserLoggedIn />} />
        <Route path="/EditGalleryDetailsPage" element={<EditGalleryDetailsPage />} />
        <Route path="/users/:userId/images" element={<AllImagesPage />} />
        <Route path="/users/:userId/galleries" element={<AllGalleriesPage />} />
        <Route path="/users/:userId/favorite-images" element={<AllFavouriteImagesPage />} />
        <Route path="/users/:userId/favorite-galleries" element={<AllFavouriteGalleriesPage />} />
        <Route path="/users/:userId/profile" element={<UserProfile />} />
        <Route path="/upload" element={<ImageUpload />} />
        <Route path="/images/:imageId" element={<ImagePage />} />
        {/* Can edit the following paths if desired */}
        <Route path="/users/:userId/personal-gallery" element={<PersonalGallery />} />
        <Route path="/users/:userId/platform-wide-gallery" element={<PlatformWideGallery />} />
        <Route path="/users/:userId/edit-personal-gallery" element={<EditPersonalGallery />} />
      </Routes>
    </Router>
  )
};

export default App;
