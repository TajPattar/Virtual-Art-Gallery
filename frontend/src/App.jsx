import './App.css'
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Link,
} from "react-router-dom";
import ImagePage from './ImagePage';
import ImageEditPage from './ImageEditPage';
import Home from './Home';

function App() {
  return (
    <Router>
      <div>
        <Link to="/">Home</Link>
        <Link to="/images">Images</Link>
        <Link to="/images/edit">Edit</Link>

        {/* above are placeholders for now */}
        {/* <Link to="/images/:imageId">Images</Link> 
        <Link to="/images/:imageId/edit">Edit</Link> */}
      </div>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/images" element={<ImagePage />} />
        <Route path="/images/edit" element={<ImageEditPage />} />
      </Routes>
    </Router>
  )
}

export default App

{
  /* The following line can be included in your src/index.js or App.js file */
}
import 'bootstrap/dist/css/bootstrap.min.css';