import React from 'react';
import ReactDOM from 'react-dom/client';
import '/src/index.css'; 
import App from './App';
import { Auth0Provider } from '@auth0/auth0-react'; 

const domain = import.meta.env.VITE_AUTH0_DOMAIN; 
const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID;
const audience = import.meta.env.VITE_AUTH0_AUDIENCE; 

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <Auth0Provider
      domain={domain}
      clientId={clientId}
      authorizationParams={{
        redirect_uri: window.location.origin,
        audience: audience, 
        scope: "openid profile email read:users create:users update:tasks write:updates write:tasks"
      }}
    >
      <App />
    </Auth0Provider>
  </React.StrictMode>
);