import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import 'bootstrap/dist/css/bootstrap.min.css';

import IndivdualGalleryPageUserLoggedIn from "./pages/IndivdualGalleryPageUserLoggedIn";
import IndivdualGalleryPageUserLoggedOut from "./pages/IndivdualGalleryPageUserLoggedOut";
import EditGalleryDetailsPage from "./pages/EditGalleryDetailsPage";

import Login from './features/auth/Login';
import Register from './features/auth/Register';
import {ImageList} from "@/features/userImages/ImageList";


function App() {
  return (

    <>
    <Router>
      <Routes>
        <Route path="/" element={<ImageList />} />
        <Route path="/users/:userId/images" element={<ImageList />} />
        <Route path="/users/:userId/galleries" element={<ImageList />} />
        <Route path="/users/:userId/favorites" element={<ImageList />} />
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
