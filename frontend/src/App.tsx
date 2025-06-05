import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'
import './App.css'
import { ImageList } from './features/userImages/ImageList'
import { UserProfile } from './features/users/UserProfile'
import { ImageUpload } from './features/userImages/ImageUpload'
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {

  return (
    <>
    <Router>
      <Routes>
        <Route path="/" element={<ImageList />} />
        <Route path="/users/:userId/images" element={<ImageList />} />
        <Route path="/users/:userId/galleries" element={<ImageList />} />
        <Route path="/users/:userId/favorites" element={<ImageList />} />
        <Route path="/users/:userId/profile" element={<UserProfile />} />
        <Route path="/upload" element={<ImageUpload />} />
      </Routes>
    </Router>
    </>
  )
}

export default App
