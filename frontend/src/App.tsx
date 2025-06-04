import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'
import './App.css'
import { ImageList } from './features/userImages/ImageList'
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
        </Routes>
      </Router>
    </>
  )
}

export default App
