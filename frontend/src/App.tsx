import React, { useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'
import { useDispatch } from 'react-redux';
import { useLazyVerifyTokenQuery } from '@/features/auth/authApi';
import { setAuthFromToken } from '@/features/auth/authslice';
import { AllFavouriteImages } from './features/profile/AllFavouriteImages';
import { AllFavouriteGalleries } from './features/profile/AllFavouriteGalleries';
import { AllImages } from './features/profile/AllImages';
import { AllGalleries } from './features/profile/AllGalleries';
import { NavBar } from './components/NavBar';
import ImageDetailsPage from './features/userImages/ImageDetailsPage';
import './App.css'
import { UserAbout } from './features/profile/UserAbout'
import { ImageUpload } from './components/ImageUpload'
import 'bootstrap/dist/css/bootstrap.min.css';
import './tailwind.css'
import EditGalleryDetailsPage from "./features/userGalleries/EditGalleryDetailsPage";
import Login from './features/auth/Login';
import Register from './features/auth/Register';
import GalleryDetailsPage from './features/userGalleries/GalleryDetailsPage';
import { UserGalleryMapPage } from './features/mapInterface/UserGalleryMapPage';
import { PlatformGalleryMapPage } from './features/mapInterface/PlatformGalleryMap';
import { EditGalleryMapPage } from './features/mapInterface/EditGalleryMapPage';
import { PlatformGalleryImages } from './features/profile/PlatformGalleryImages'
import SearchPage from './features/search/SearchPage';
import Verify from './features/auth/Verify';
import { ProfilePage } from './features/profile/ProfilePage';
import { Bounce, ToastContainer } from 'react-toastify';
import { userLoggedOut } from '@/features/auth/authslice';
import LoadingButton from './components/buttons/LoadingButton';
// import { useAuthInit } from './hooks/useAuthInit';

function App() {
  // const { isLoading } = useAuthInit();

  const dispatch = useDispatch();
  const [verifyToken, { data: tokenData, isLoading, error }] = useLazyVerifyTokenQuery();

  useEffect(() => {
    // Verify token on app startup to check if user is already logged in
    verifyToken();
  }, [verifyToken]);

  useEffect(() => {
    if (tokenData?.valid && tokenData.user) {
      // Token is valid, set user in Redux state
      dispatch(setAuthFromToken({ user: tokenData.user }));
    } else if (error && 'status' in error && (error.status === 401 || error.status === 403)) {
      dispatch(userLoggedOut());
    }
  }, [tokenData, error, dispatch]);
  if (isLoading) {
    return <LoadingButton />;
  }

  return (
    <Router>
      <NavBar />
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        closeOnClick={false}
        pauseOnHover={false}
        draggable={false}
        transition={Bounce}
        theme="light"
      />
      <Routes>
        <Route path="/" element={<PlatformGalleryMapPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify" element={<Verify />} />
        <Route path="/users/:userId" element={<ProfilePage />} >
          <Route index element={<AllImages />} />
          <Route path="images" element={<AllImages />} />
          <Route path="galleries" element={<AllGalleries />} />
          <Route path="favorite-images" element={<AllFavouriteImages />} />
          <Route path="favorite-galleries" element={<AllFavouriteGalleries />} />
          <Route path="platform-images" element={<PlatformGalleryImages />} />
          <Route path="about" element={<UserAbout />} />
        </Route>
        <Route path="/upload" element={<ImageUpload />} />
        <Route path="/images/:imageId" element={<ImageDetailsPage />} />
        <Route path="/galleries/:galleryId" element={<GalleryDetailsPage />} />
        <Route path="/galleries/:galleryId/edit" element={<EditGalleryDetailsPage />} />
        <Route path="/galleries/:galleryId/map" element={<UserGalleryMapPage />} />
        <Route path="/galleries/:galleryId/map/edit" element={<EditGalleryMapPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="*" element={<h3>Oops... Page not found.</h3>} />
      </Routes>
    </Router>
  )
}

export default App;