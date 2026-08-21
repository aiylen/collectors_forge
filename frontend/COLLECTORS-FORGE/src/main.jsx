import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './context/AuthContext';

// Bootstrap (CSS + JS) — self-hosted, no external CDN round-trip
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

// Font Awesome icons — self-hosted
import '@fortawesome/fontawesome-free/css/all.min.css';

import 'aos/dist/aos.css';
import './styles/global.css'; // loaded last so our theme overrides everything above it

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);
