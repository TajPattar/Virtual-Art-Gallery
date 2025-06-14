import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom'
import { AllFavouriteImagesPage } from './features/userFavourites/AllFavouriteImagesPage';
import { AllFavouriteGalleriesPage } from './features/userFavourites/AllFavouriteGalleriesPage';
import { AllImagesPage } from './features/userImages/AllImagesPage';
import { AllGalleriesPage } from './features/userGalleries/AllGalleriesPage';
import { NavBar } from './components/NavBar';
import ImageDetailsPage from './features/userImages/ImageDetailsPage';
import './App.css'
import { UserProfile } from './features/users/UserProfile'
import { ImageUpload } from './components/ImageUpload'
import 'bootstrap/dist/css/bootstrap.min.css';
import PersonalGallery from './PersonalGallery';
import PlatformWideGallery from './PlatformWideGallery';
import EditPersonalGallery from './EditPersonalGallery';
import './tailwind.css'
// import { useAppDispatch } from './app/hooks';
// import { userLoggedIn } from './features/auth/authslice';
import EditGalleryDetailsPage from "./features/userGalleries/EditGalleryDetailsPage";
import Login from './features/auth/Login';
import Register from './features/auth/Register';
import GalleryDetailsPage from './features/userGalleries/GalleryDetailsPage';
import { UserGalleryMapPage } from './features/mapInterface/UserGalleryMapPage';
import { PlatformGalleryMapPage } from './features/mapInterface/PlatformGalleryMap';
import { EditGalleryMapPage } from './features/mapInterface/EditGalleryMapPage';
import { PlatformImagesPage } from './features/userImages/PlatformImagesPage'
import SearchPage from './features/search/SearchPage';

function App() {
  // const dispatch = useAppDispatch()

  return (
    <Router>
      {/* Testing purposes */}
      {/* <div>
        <Link to="/" className='m-2'>Home</Link>
        <Link to="/images/1" className='m-2'>Image 1</Link>
        <Link to="/images/2" className='m-2'>Image 2</Link>
        <Link to="/images/999" className='m-2'>Image NULL</Link>
        <Link to="/users/1/images" className='m-2'>User 1</Link>
        <Link to="/users/2/images" className='m-2'>User 2</Link>
        <Link to="/users/999/images" className='m-2'>User NULL</Link>
        <button onClick={() => dispatch(userLoggedIn({ user: "1" }))} className='m-2'>Switch to user 1</button>
        <button onClick={() => dispatch(userLoggedIn({ user: "2" }))} className='m-2'>Switch to user 2</button>
        <button onClick={() => dispatch(userLoggedIn({ user: null }))} className='m-2'>Switch to user null</button>
      </div> */}
      <div className='sideNavBar'>
        <NavBar />
      </div>
      <Routes>
        <Route path="/" element={<PlatformGalleryMapPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/EditGalleryDetailsPage" element={<EditGalleryDetailsPage />} />
        <Route path="/users/:userId/images" element={<AllImagesPage />} />
        <Route path="/users/:userId/galleries" element={<AllGalleriesPage />} />
        <Route path="/users/:userId/favorite-images" element={<AllFavouriteImagesPage />} />
        <Route path="/users/:userId/favorite-galleries" element={<AllFavouriteGalleriesPage />} />
        <Route path="/users/:userId/platform-images" element={<PlatformImagesPage />} />
        <Route path="/users/:userId/profile" element={<UserProfile />} />
        <Route path="/upload" element={<ImageUpload />} />
        <Route path="/images/:imageId" element={<ImageDetailsPage />} />
        <Route path="/galleries/:galleryId" element={<GalleryDetailsPage />} />
        <Route path="/galleries/:galleryId/edit" element={<EditGalleryDetailsPage />} />
        <Route path="*" element={<h3>Oops... Page not found.</h3>} />

        <Route path="/galleries/:galleryId/map" element={<UserGalleryMapPage />} />
        <Route path="/galleries/:galleryId/map/edit" element={<EditGalleryMapPage />} />

        {/* Can edit the following paths if desired */}
        <Route path="/galleries/:galleryId/personal-gallery" element={<PersonalGallery />} />
        <Route path="/galleries/:galleryId/edit-personal-gallery" element={<EditPersonalGallery />} />

        {/* The below are not linked because I'm not sure how it works */}
        <Route path="/galleries/:galleryId/platform-wide-gallery" element={<PlatformWideGallery />} />
        <Route path="/search" element={<SearchPage />} />
      </Routes>
    </Router >
  )
};

export default App;
