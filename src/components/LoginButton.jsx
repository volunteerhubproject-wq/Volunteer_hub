// src/components/LoginButton.jsx
import React from 'react';
import { useAuth0 } from '@auth0/auth0-react';

const LoginButton = () => {
  const { loginWithRedirect, isAuthenticated, logout, isLoading } = useAuth0();

  if (isLoading) {
    return <div>טוען...</div>;
  }

  if (isAuthenticated) {
    return (
      <button 
        onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
        style={{ padding: '10px', backgroundColor: 'red', color: 'white', border: 'none' }}
      >
        התנתק/י
      </button>
    );
  }

  return (
    <button 
      onClick={() => loginWithRedirect()}
      style={{ padding: '10px', backgroundColor: 'green', color: 'white', border: 'none' }}
    >
      התחבר/י
    </button>
  );
};

export default LoginButton;