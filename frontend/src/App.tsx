import './App.css'
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Link,
} from "react-router-dom";
import Home from './Home';
import ImageEditPage from './ImageEditPage';
import ImagePage from './ImagePage';
import 'bootstrap/dist/css/bootstrap.min.css';
import './tailwind.css'

import { useAppDispatch } from './app/hooks';
import { userLoggedIn } from './features/auth/authslice';

function App() {
  const dispatch = useAppDispatch()

  return (
    <Router>
      <div>
        {/* Testing purposes */}
        <Link to="/" className='m-2'>Home</Link>
        <Link to="/images/1" className='m-2'>Image 1</Link>
        <Link to="/images/2" className='m-2'>Image 2</Link>
        <Link to="/images/3" className='m-2'>Non-existent Image</Link>
        <Link to="/images/1/edit" className='m-2'>Edit Image 1</Link>
        <Link to="/images/2/edit" className='m-2'>Edit Image 2</Link>
        <Link to="/images/3/edit" className='m-2'>Edit Non-existent Image</Link>
        <button onClick={() => dispatch(userLoggedIn({ user: "1" }))} className='m-2'>Switch to user 1</button>
        <button onClick={() => dispatch(userLoggedIn({ user: "2" }))} className='m-2'>Switch to user 2</button>
        <button onClick={() => dispatch(userLoggedIn({ user: null }))} className='m-2'>Switch to user null</button>
      </div>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/images/:imageId" element={<ImagePage />} />
        <Route path="/images/:imageId/edit" element={<ImageEditPage />} />
      </Routes>
    </Router>
  )
}

export default App

// import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'
// import './App.css'
// import { ImageList } from './features/userImages/ImageList'
// import 'bootstrap/dist/css/bootstrap.min.css';

// function App() {

//   return (
//     <>
//     <Router>
//       <Routes>
//         <Route path="/" element={<ImageList />} />
//         <Route path="/users/:userId/images" element={<ImageList />} />
//         <Route path="/users/:userId/galleries" element={<ImageList />} />
//         <Route path="/users/:userId/favorites" element={<ImageList />} />
//       </Routes>
//     </Router>
//     </>
//   )
// }

// export default App