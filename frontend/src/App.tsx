import { BrowserRouter, Routes, Route } from "react-router-dom";
import 'bootstrap/dist/css/bootstrap.min.css';
import IndivdualGalleryPageUserLoggedIn from "./pages/IndivdualGalleryPageUserLoggedIn";
import IndivdualGalleryPageUserLoggedOut from "./pages/IndivdualGalleryPageUserLoggedOut";
import EditGalleryDetailsPage from "./pages/EditGalleryDetailsPage";

function App() {
  return (
      <BrowserRouter>
        <Routes>
          <Route path="/IndivdualGalleryPageUserLoggedOut" element={<IndivdualGalleryPageUserLoggedOut />} />
          <Route path="/IndivdualGalleryPageUserLoggedIn" element={<IndivdualGalleryPageUserLoggedIn />} />
          <Route path="/EditGalleryDetailsPage" element={<EditGalleryDetailsPage />} />
        </Routes>
      </BrowserRouter>
  );
}

export default App;
