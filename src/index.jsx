// src/index.jsx - קוד מתוקן עם נתיב CSS מוחלט

import React from 'react';
import ReactDOM from 'react-dom/client';
import '/src/index.css'; // 🚨 הנתיב שונה לנתיב מוחלט
import App from './App';
import reportWebVitals from './reportWebVitals';
import { Auth0Provider } from '@auth0/auth0-react'; 

const domain = import.meta.env.VITE_AUTH0_DOMAIN; 
const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID;
const audience = import.meta.env.VITE_AUTH0_AUDIENCE; 

console.log('Auth0 Domain:', domain);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <Auth0Provider
      domain={domain}
      clientId={clientId}
      authorizationParams={{
        redirect_uri: window.location.origin,
        audience: audience, 
        scope: "openid profile email read:current_user update:current_user_metadata", 
      }}
    >
      <App />
    </Auth0Provider>
  </React.StrictMode>
);

reportWebVitals();