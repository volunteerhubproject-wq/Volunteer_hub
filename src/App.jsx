import React from 'react';
import LoginButton from './components/LoginButton';
import PermissionChecker from './components/PermissionChecker'; 
import { useAuth0 } from '@auth0/auth0-react'; 
import { usePermission } from './hooks/usePermission'; 

const CreateUserButton = () => {
    const canCreate = usePermission('create:users'); 

    if (!canCreate) {
        return null;
    }

    return (
        <button style={{ 
            marginTop: '15px', 
            padding: '10px 20px', 
            backgroundColor: '#00cc00', 
            color: 'white', 
            fontWeight: 'bold',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
        }}>
            ➕ יצירת משתמש חדש
        </button>
    );
};

function App() {
  const { isAuthenticated, isLoading } = useAuth0();

  if (isLoading) {
      return <h1 style={{ color: 'black' }}>טוען נתוני משתמש...</h1>; 
  }
  
  return (
    <div style={{ 
        padding: '20px', 
        textAlign: 'center', 
        color: 'black', 
        minHeight: '100vh',
        fontFamily: 'Arial, sans-serif' 
    }}>
      <h1>שלום ל-Abiroteam Hub</h1>
      <LoginButton />
      
      {isAuthenticated && (
          <>
             <p style={{ marginTop: '20px', color: 'darkgreen', fontWeight: 'bold' }}>
               🎉 מחובר בהצלחה!
             </p>
             
             <CreateUserButton />
             
             <PermissionChecker /> 
          </>
      )}
    </div>
  );
}

export default App;