import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'
import { AllFavouritesPage } from './features/userImages/AllFavouritesPage';
import { AllImagesPage } from './features/userImages/AllImagesPage';
import { AllGalleriesPage } from './features/userImages/AllGalleriesPage';
import { NavBar } from './components/NavBar';

import './App.css'
<<<<<<< HEAD
=======
import { ImageList } from './features/userImages/ImageList'
import { UserProfile } from './features/users/UserProfile'
import { ImageUpload } from './features/userImages/ImageUpload'
>>>>>>> 8fd45ec286840139174b98c625dab30f9b2454db
import 'bootstrap/dist/css/bootstrap.min.css';

function HomePage() {
  return <h1>Temporary Home Page</h1>
}

function App() {

  return (
    <>
    <Router>
<<<<<<< HEAD
        <div className='sideNavBar'>
          <NavBar />
        </div>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/users/:userId/images" element={<AllImagesPage />} />
            <Route path="/users/:userId/galleries" element={<AllGalleriesPage />} />
            <Route path="/users/:userId/favorites" element={<AllFavouritesPage />} />
          </Routes>
=======
      <Routes>
        <Route path="/" element={<ImageList />} />
        <Route path="/users/:userId/images" element={<ImageList />} />
        <Route path="/users/:userId/galleries" element={<ImageList />} />
        <Route path="/users/:userId/favorites" element={<ImageList />} />
        <Route path="/users/:userId/profile" element={<UserProfile />} />
        <Route path="/upload" element={<ImageUpload />} />
      </Routes>
>>>>>>> 8fd45ec286840139174b98c625dab30f9b2454db
    </Router>
    </>
  )
}

export default App
