import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'
import './App.css'
import { ImageList } from './features/userImages/ImageList'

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

{
  /* The following line can be included in your src/index.js or App.js file */
}
import 'bootstrap/dist/css/bootstrap.min.css';