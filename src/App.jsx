import React from 'react';
import LoginButton from './components/LoginButton';
import PermissionChecker from './components/PermissionChecker'; 
import { useAuth0 } from '@auth0/auth0-react'; 
import { usePermission } from './hooks/usePermission'; 

const LOGO_URL = "https://yt3.googleusercontent.com/ytc/AIdro_mCHRPZdfKm9sDuOcYb2wSfJ1z21AefpM6o1vJ2aNlCMg=s900-c-k-c0x00ffffff-no-rj";
const API_URL = "https://reimagined-train-pj5944jxp6r9367xq-4000.app.github.dev/api/users";

const CreateUserButton = () => {
    const { getAccessTokenSilently } = useAuth0();
    const canCreate = usePermission('create:users'); 

    if (!canCreate) {
        return null;
    }

    const handleCreateUser = async () => {
        try {
            const token = await getAccessTokenSilently({
                authorizationParams: {
                    audience: 'https://abiroteam.com/api', 
                }
            });

            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`, 
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    name: 'New Volunteer', 
                    email: 'test.user@example.com' 
                })
            });

            if (response.ok) {
                const data = await response.json();
                alert(`✅ הצלחה: המשתמש נוצר!`);
            } else if (response.status === 403) {
                 alert("❌ נכשל: אין הרשאה (403 Forbidden). ה-API חסם את הפעולה.");
            } else {
                const errorText = await response.text();
                alert(`❌ כשל API: ${response.status} - ${errorText}`);
            }

        } catch (error) {
            alert(`❌ כשל כללי ב-API: ${error.message}`);
        }
    };

    return (
        <button 
            onClick={handleCreateUser} 
            style={{ 
                marginTop: '15px', 
                padding: '10px 20px', 
                backgroundColor: '#00cc00', 
                color: 'white', 
                fontWeight: 'bold',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
            }}
        >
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
      
      <img 
          src={LOGO_URL} 
          alt="Abiroteam Logo" 
          style={{ width: '100px', height: '100px', borderRadius: '50%', marginBottom: '20px' }} 
      />

      <h1> ברוכים הבאים למרכז המתנדבים הדיגיטלי</h1>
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