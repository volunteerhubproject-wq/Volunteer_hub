// src/components/PermissionChecker.jsx - קוד סופי ותקין

import React from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { jwtDecode } from 'jwt-decode'; // ייתכן ויהיה צורך בהתקנה: npm install jwt-decode

const PermissionChecker = () => {
    const { getAccessTokenSilently, user } = useAuth0();
    const [userPermissions, setUserPermissions] = React.useState([]);

    React.useEffect(() => {
        const fetchPermissions = async () => {
            try {
                const token = await getAccessTokenSilently({
                    authorizationParams: {
                        audience: 'https://abiroteam.com/api', 
                        scope: 'openid profile email read:current_user update:current_user_metadata'
                    }
                });
                
                // 🚨 קבלת ההרשאות ישירות מהטוקן (הכי פשוט והכי נכון)
                const decodedToken = jwtDecode(token); // זה יראה את ה-Payload ששלחת
                
                // 🚨 הנתיב הנכון הוא 'permissions' ולא ה-claim המותאם אישית
                const permissions = decodedToken.permissions || user.permissions || [];
                
                setUserPermissions(permissions);
            } catch (error) {
                console.error("Failed to fetch permissions:", error);
                setUserPermissions(["Error loading permissions"]);
            }
        };
        fetchPermissions();
    }, [getAccessTokenSilently, user]);

    // בדיקה: האם יש למשתמש הרשאה ספציפית?
    const canCreateUsers = userPermissions.includes('create:users'); 
    
    return (
        <div style={{ marginTop: '20px', borderTop: '1px solid black', paddingTop: '10px', backgroundColor: '#fff' }}>
            <h2>בדיקת הרשאות (RBAC)</h2>
            
            {canCreateUsers ? (
                <p style={{ color: 'darkgreen', fontWeight: 'bold' }}>✅ מנהל: יש לך הרשאה ליצור משתמשים.</p>
            ) : (
                 <p style={{ color: 'red', fontWeight: 'bold' }}>❌ אין הרשאה ליצור משתמשים.</p>
            )}

            <h4 style={{ textDecoration: 'underline' }}>כל ההרשאות שהתקבלו:</h4>
            <ul style={{ listStyleType: 'none', padding: 0 }}>
                {userPermissions.map(p => <li key={p}>{p}</li>)}
            </ul>
        </div>
    );
};

export default PermissionChecker;