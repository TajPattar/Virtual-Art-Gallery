import './App.css';
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Link,
} from "react-router-dom";
import PersonalGallery from './PersonalGallery';
import PlatformWideGallery from './PlatformWideGallery';
import EditPersonalGallery from './EditPersonalGallery';

function App() {
  return (
    <Router>
      <div>
        <Link to="/personal-gallery">Personal Gallery</Link>
        <Link to="/platform-wide-gallery">Platform-Wide Gallery</Link>
        <Link to="/edit-personal-gallery">Edit Personal Gallery</Link>
      </div>
      <Routes>
        <Route path="/personal-gallery" element={<PersonalGallery />} />
        <Route path="/platform-wide-gallery" element={<PlatformWideGallery />} />
        <Route path="/edit-personal-gallery" element={<EditPersonalGallery />} />
      </Routes>
    </Router>
  );
}

export default App;
