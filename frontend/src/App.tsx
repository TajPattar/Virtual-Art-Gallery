import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'
import './App.css'
import { ImageList } from './features/userImages/ImageList'
import 'bootstrap/dist/css/bootstrap.min.css';
import PersonalGallery from './PersonalGallery';
import PlatformWideGallery from './PlatformWideGallery';
import EditPersonalGallery from './EditPersonalGallery';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<ImageList />} />
        <Route path="/users/:userId/images" element={<ImageList />} />
        <Route path="/users/:userId/galleries" element={<ImageList />} />
        <Route path="/users/:userId/favorites" element={<ImageList />} />
        <Route path="/users/:userId/personal-gallery" element={<PersonalGallery />} />
        <Route path="/users/:userId/platform-wide-gallery" element={<PlatformWideGallery />} />
        <Route path="/users/:userId/edit-personal-gallery" element={<EditPersonalGallery />} />
      </Routes>
    </Router>
  )
};

export default App;
