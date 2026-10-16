/**
 * TravelTales Application Main Entry (App.jsx)
 * Configures React Router routes, global TravelProvider, Navbar, Footer, and Toast notifications.
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { TravelProvider } from './context/TravelContext.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Toast from './components/Toast.jsx';

import HomePage from './pages/HomePage.jsx';
import DestinationsPage from './pages/DestinationsPage.jsx';
import PlannerPage from './pages/PlannerPage.jsx';
import MapPage from './pages/MapPage.jsx';
import SavedPage from './pages/SavedPage.jsx';
import BookingPage from './pages/BookingPage.jsx';

function App() {
  return (
    <BrowserRouter>
      <TravelProvider>
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/destinations" element={<DestinationsPage />} />
            <Route path="/planner" element={<PlannerPage />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/saved" element={<SavedPage />} />
            <Route path="/booking" element={<BookingPage />} />
            {/* Fallback route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
        <Toast />
      </TravelProvider>
    </BrowserRouter>
  );
}

export default App;
