import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'
import { AllFavouritesPage } from './features/userFavourites/AllFavouritesPage';
import { AllImagesPage } from './features/userImages/AllImagesPage';
import { AllGalleriesPage } from './features/userGalleries/AllGalleriesPage';
import { NavBar } from './components/NavBar';

import './App.css'
import { UserProfile } from './features/users/UserProfile'
import { ImageUpload } from './components/ImageUpload'
import 'bootstrap/dist/css/bootstrap.min.css';

import IndivdualGalleryPageUserLoggedIn from "./pages/IndivdualGalleryPageUserLoggedIn";
import IndivdualGalleryPageUserLoggedOut from "./pages/IndivdualGalleryPageUserLoggedOut";
import EditGalleryDetailsPage from "./pages/EditGalleryDetailsPage";

import Login from './features/auth/Login';
import Register from './features/auth/Register';

function HomePage() {
  return <h1>Temporary Home Page</h1>
}

function App() {
  return (

    <>
    <Router>
        <div className='sideNavBar'>
          <NavBar />
        </div>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/IndivdualGalleryPageUserLoggedOut" element={<IndivdualGalleryPageUserLoggedOut />} />
            <Route path="/IndivdualGalleryPageUserLoggedIn" element={<IndivdualGalleryPageUserLoggedIn />} />
            <Route path="/EditGalleryDetailsPage" element={<EditGalleryDetailsPage />} />
            <Route path="/users/:userId/images" element={<AllImagesPage />} />
            <Route path="/users/:userId/galleries" element={<AllGalleriesPage />} />
            <Route path="/users/:userId/favorites" element={<AllFavouritesPage />} />
            <Route path="/users/:userId/profile" element={<UserProfile />} />
            <Route path="/upload" element={<ImageUpload />} />
          </Routes>
    </Router>
    </>
  )

}

export default App;
