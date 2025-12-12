import React, { useState } from 'react';
import LoginButton from './components/LoginButton';
import PermissionChecker from './components/PermissionChecker'; 
import { useAuth0 } from '@auth0/auth0-react'; 
import { usePermission } from './hooks/usePermission'; 

// 🚨 הגדרת התפקידים וה-IDs
const ROLES = [
    { name: "Volunteer", id: "rol_B1Yvp4DD8mcRQYbu" },
    { name: "QC - Quality control", id: "rol_2cLSQhL13kemZc2x" },
    { name: "Supervisor", id: "rol_GfSFaEhZqsnsFwKp" },
    { name: "Admin (Full Access)", id: "rol_PxPn3NYXcrKfguiy" },
];

const LOGO_URL = "https://yt3.googleusercontent.com/ytc/AIdro_mCHRPZdfKm9sDuOcYb2wSfJ1z21AefpM6o1vJ2aNlCMg=s900-c-k-c0x00ffffff-no-rj";
const API_URL = "https://reimagined-train-pj5944jxp6r9367xq-4000.app.github.dev/api/users";

// -----------------------------------------------------------
// 1. קומפוננטה ליצירת משתמש (כולל בחירת תפקיד)
// -----------------------------------------------------------
const CreateUserButton = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [selectedRole, setSelectedRole] = useState(ROLES[0].id);
    const [isLoadingState, setIsLoadingState] = useState(false);
    
    const { getAccessTokenSilently } = useAuth0();
    const canCreate = usePermission('create:users'); 

    if (!canCreate) {
        return null;
    }

    const handleCreateUser = async (e) => {
        e.preventDefault();
        setIsLoadingState(true);

        const userDetails = {
            email: email, 
            password: password,
            roleId: selectedRole,
        };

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
                body: JSON.stringify(userDetails)
            });

            setIsLoadingState(false);

            if (response.status === 201) {
                alert(`✅ הצלחה! המשתמש ${email} נוצר והוקצה לו תפקיד.`);
                setEmail('');
                setPassword('');
                setSelectedRole(ROLES[0].id);
            } else {
                const errorBody = await response.json();
                alert(`❌ כשל: ${response.status} - ${errorBody.message}`);
            }

        } catch (error) {
            setIsLoadingState(false);
            alert(`❌ כשל כללי: ${error.message}`);
        }
    };

    return (
        <form onSubmit={handleCreateUser} style={{ 
            marginTop: '25px', 
            padding: '20px', 
            border: '1px solid #ddd', 
            borderRadius: '8px',
            maxWidth: '400px',
            margin: '25px auto',
            textAlign: 'left'
        }}>
            <h3>➕ יצירת משתמש חדש</h3>
            
            <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>אימייל:</label>
                <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{ width: '95%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                />
            </div>

            <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>סיסמה:</label>
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={{ width: '95%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                />
            </div>
            
            <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>תפקיד:</label>
                <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    required
                    style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                >
                    {ROLES.map((role) => (
                        <option key={role.id} value={role.id}>
                            {role.name}
                        </option>
                    ))}
                </select>
            </div>


            <button 
                type="submit"
                disabled={isLoadingState}
                style={{ 
                    padding: '10px 20px', 
                    backgroundColor: isLoadingState ? '#88cc88' : '#00cc00', 
                    color: 'white', 
                    fontWeight: 'bold',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    width: '100%'
                }}
            >
                {isLoadingState ? 'יוצר משתמש...' : 'אישור ויצירת משתמש'}
            </button>
        </form>
    );
};

// -----------------------------------------------------------
// 2. קומפוננטה לניהול משתמשים (Admin Tab)
// -----------------------------------------------------------
const UserManagementTab = () => {
    // 🚨 כאן נוסיף את קוד שליפת המשתמשים וניהול התפקידים בשלב הבא
    return (
        <div style={{ marginTop: '30px' }}>
            <h2>📝 ניהול משתמשים ותפקידים</h2>
            <p>שלב הבא: בניית רשימת המשתמשים וטפסי עדכון תפקיד.</p>
        </div>
    );
};


// -----------------------------------------------------------
// 3. קומפוננטת App ראשית (מבנה טאבים)
// -----------------------------------------------------------
function App() {
  const { isAuthenticated, isLoading } = useAuth0();
  const [activeTab, setActiveTab] = useState('home');
  const isAdmin = usePermission('create:users'); 

  if (isLoading) {
      return <h1 style={{ color: 'black' }}>טוען נתוני משתמש...</h1>; 
  }
  
  const renderContent = () => {
      if (activeTab === 'admin' && isAuthenticated && isAdmin) {
          return <UserManagementTab />;
      }
      
      return (
        <>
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
        </>
      );
  };
  
  const renderTabs = () => (
      isAuthenticated && isAdmin && (
          <div style={{ margin: '20px 0', borderBottom: '2px solid #ddd' }}>
              <button 
                  onClick={() => setActiveTab('home')}
                  style={{ padding: '10px 15px', border: 'none', background: activeTab === 'home' ? '#eee' : 'transparent' }}
              >
                  🏠 עמוד הבית
              </button>
              <button 
                  onClick={() => setActiveTab('admin')}
                  style={{ padding: '10px 15px', border: 'none', background: activeTab === 'admin' ? '#eee' : 'transparent' }}
              >
                  ⚙️ ניהול משתמשים
              </button>
          </div>
      )
  );

  return (
    <div style={{ 
        padding: '20px', 
        textAlign: 'center', 
        color: 'black', 
        minHeight: '100vh',
        fontFamily: 'Arial, sans-serif' 
    }}>
      {renderTabs()}
      {renderContent()}
    </div>
  );
}

export default App;