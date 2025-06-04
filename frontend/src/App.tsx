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

// import './App.css'
// import {
//   BrowserRouter as Router,
//   Route,
//   Routes,
//   Link,
// } from "react-router-dom";
// import ImageDetailPage from './ImagePage';
// import ImageEditPage from './ImageEditPage';
// import Home from './Home';
// import 'bootstrap/dist/css/bootstrap.min.css';

// function App() {
//   return (
//     <Router>
//       <div>
//         <Link to="/">Home</Link>
//         <Link to="/images/1">Image 1</Link> 
//         <Link to="/images/1/edit">Edit Image 1</Link>
//       </div>

//       <Routes>
//         <Route path="/" element={<Home />} />
//         <Route path="/images/:imageId" element={<ImageDetailPage />} />
//         <Route path="/images/:imageId/edit" element={<ImageEditPage />} />
//       </Routes>
//     </Router>
//   )
// }

// export default App
