import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'
import { AllFavouritesPage } from './features/userImages/AllFavouritesPage';
import { AllImagesPage } from './features/userImages/AllImagesPage';
import { AllGalleriesPage } from './features/userImages/AllGalleriesPage';
import { NavBar } from './components/NavBar';

import './App.css'
import 'bootstrap/dist/css/bootstrap.min.css';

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
            <Route path="/users/:userId/images" element={<AllImagesPage />} />
            <Route path="/users/:userId/galleries" element={<AllGalleriesPage />} />
            <Route path="/users/:userId/favorites" element={<AllFavouritesPage />} />
          </Routes>
    </Router>
    </>
  )
}

export default App
