import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ActressGrid from "./components/ActressGrid";

// Lazy load GalleryPage
const GalleryPage = lazy(() => import("./components/GalleryPage"));

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<ActressGrid />} />
        <Route
          path="/gallery/:slug"
          element={
            <Suspense fallback={<div className="loader">Loading Gallery...</div>}>
              <GalleryPage />
            </Suspense>
          }
        />
      </Routes>
    </Router>
  );
};

export default App;
