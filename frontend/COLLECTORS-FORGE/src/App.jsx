import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import AOS from 'aos';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CustomCursor from './components/CustomCursor';
import ParticleCanvas from './components/ParticleCanvas';
import Home from './pages/Home';
import Products from './pages/Products';
import About from './pages/About';
import Contact from './pages/Contact';
import Shop from './pages/Shop';
import Blog from './pages/Blog';
import BlogDetail from './pages/BlogDetail';
import Messages from './pages/Messages';
import Profile from './pages/Profile';
import Leaderboard from './pages/Leaderboard';
import Register from './components/Register';
import Login from './components/Login';
import Admin from './pages/Admin';
import ProtectedRoute from './routes/ProtectedRoute';
import FloatingMessageButton from './components/FloatingMessageButton';

function AppRoutes() {
  const location = useLocation();

  // Initialize AOS once for the whole app (was being re-initialized on every page)
  useEffect(() => {
    AOS.init({ duration: 700, easing: 'ease-out', once: true });
  }, []);

  // Re-scan the DOM for newly-mounted [data-aos] elements after each route change
  useEffect(() => {
    AOS.refresh();
  }, [location.pathname]);

  // Scroll to top on every route change — otherwise the new page keeps the previous
  // page's scroll position (e.g. landing at the footer if you'd scrolled down before navigating)
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/products" element={<Products />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/shop" element={<Shop />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:id" element={<BlogDetail />} />
      <Route path="/leaderboard" element={<Leaderboard />} />
      <Route
        path="/messages"
        element={
          <ProtectedRoute>
            <Messages />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly>
            <Admin />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <CustomCursor />
      <ParticleCanvas />
      <Navbar />
      <main className="page-content">
        <AppRoutes />
      </main>
      <Footer />
      <FloatingMessageButton />
    </BrowserRouter>
  );
}
