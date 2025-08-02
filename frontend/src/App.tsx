import React, { useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'
import { useDispatch } from 'react-redux';
import { useLazyVerifyTokenQuery } from '@/features/auth/authApi';
import { selectIsAuthenticated, setAuthFromToken } from '@/features/auth/authslice';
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
import Loading from './components/Loading';
import Cookies from 'js-cookie'
import { SessionObserver } from './components/SessionObserver';
import { toStaticUrl } from './api/urls';
import AboutPage from '@/features/home/HomePage'
import RouteObserver from './features/routes/RouteObserver';

function App() {
  const dispatch = useDispatch();

  const [verifyToken, { isLoading }] = useLazyVerifyTokenQuery();

  useEffect(() => {
    // similar to localstorage, but stored in cookies
    // we do not verify on refresh if user has not logged in before
    if (!Cookies.get("authExpiry")) return

    verifyToken()
      .unwrap()
      .then(data => {
        if (data?.valid && data.user) {
          dispatch(setAuthFromToken({ user: data.user }));
        }
      })
      .catch(err => {
        if (err.status === 401) {
          dispatch(userLoggedOut());
        }
      })
  }, []);

  // Set favicon (in browser tab) dynamically
  useEffect(() => {
    const link = (document.querySelector("link[rel*='icon']") as HTMLLinkElement) || document.createElement('link');
    link.type = 'image/png';
    link.rel = 'shortcut icon';
    link.href = toStaticUrl('/virtualartgallerylogo.png');
    document.getElementsByTagName('head')[0].appendChild(link);
  }, []);

  if (isLoading) return <Loading />

  return (
    <Router>
      <SessionObserver />
      <RouteObserver />
      <NavBar />
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        closeOnClick={true}
        pauseOnHover={false}
        draggable={false}
        transition={Bounce}
        theme="light"
      />
      <Routes>
        <Route path="/" element={<AboutPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        {/* <Route path="/verify" element={<Verify />} /> */}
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
        <Route path="/platformwidegallery" element={<PlatformGalleryMapPage />} />
        <Route path="*" element={<h3>Oops... Page not found.</h3>} />
      </Routes>
    </Router>
  )
}

export default App;