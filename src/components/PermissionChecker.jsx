import React, { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { jwtDecode } from 'jwt-decode';

const PermissionChecker = () => {
    const { getAccessTokenSilently, isAuthenticated } = useAuth0();
    const [userPermissions, setUserPermissions] = useState([]);
    const [tokenData, setTokenData] = useState(null);

    useEffect(() => {
        const fetchPermissions = async () => {
            if (!isAuthenticated) return;
            try {
                const token = await getAccessTokenSilently({
                    authorizationParams: {
                        audience: 'https://abiroteam.com/api',
                        // מבקשים את כל ה-scopes כדי לראות אותם בבדיקה
                        scope: 'read:users create:users write:updates write:tasks delete:tasks delete:updates'
                    }
                });
                
                const decoded = jwtDecode(token);
                setTokenData(decoded);
                setUserPermissions(decoded.permissions || []);
            } catch (error) {
                console.error("Error decoding token:", error);
                setUserPermissions(["שגיאה בטעינת הרשאות"]);
            }
        };
        fetchPermissions();
    }, [getAccessTokenSilently, isAuthenticated]);

    if (!isAuthenticated) return null;

    return (
        <div style={{ margin: '20px', padding: '15px', border: '2px dashed #ccc', backgroundColor: '#fff', direction: 'rtl', textAlign: 'right' }}>
            <h3 style={{ color: '#d63384' }}>🛠 כלי בדיקת הרשאות (Debug Mode)</h3>
            
            <div style={{ display: 'flex', gap: '20px' }}>
                <div>
                    <strong>הרשאות פעילות בטוקן:</strong>
                    <ul style={{ color: 'blue', fontWeight: 'bold' }}>
                        {userPermissions.map(p => <li key={p}>{p}</li>)}
                        {userPermissions.length === 0 && <li>אין הרשאות (משתמש רגיל / מתנדב)</li>}
                    </ul>
                </div>
                
                <div style={{ borderRight: '1px solid #eee', paddingRight: '20px' }}>
                    <strong>סטטוס זיהוי:</strong>
                    <p>אדמין: {userPermissions.includes('admin') || userPermissions.includes('create:users') ? '✅ כן' : '❌ לא'}</p>
                    <p>יכול למחוק: {userPermissions.includes('delete:tasks') ? '✅ כן' : '❌ לא'}</p>
                </div>
            </div>
            
            <details>
                <summary style={{ cursor: 'pointer', color: '#666' }}>צפייה ב-Token המלא (Raw Data)</summary>
                <pre style={{ fontSize: '10px', backgroundColor: '#f4f4f4', padding: '10px' }}>
                    {JSON.stringify(tokenData, null, 2)}
                </pre>
            </details>
        </div>
    );
};

export default PermissionChecker;