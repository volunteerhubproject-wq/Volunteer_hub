import React from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { jwtDecode } from 'jwt-decode';

export const usePermission = (requiredPermissions) => {
    const { isAuthenticated, getAccessTokenSilently } = useAuth0();
    const [userPermissions, setUserPermissions] = React.useState(null); 

    React.useEffect(() => {
        if (!isAuthenticated) {
            setUserPermissions([]);
            return;
        }

        const fetchPermissions = async () => {
            try {
                const token = await getAccessTokenSilently();
                const decodedToken = jwtDecode(token);
                const permissions = decodedToken.permissions || [];
                setUserPermissions(permissions);
            } catch (error) {
                console.error("Failed to load permissions:", error);
                setUserPermissions([]);
            }
        };
        fetchPermissions();
    }, [isAuthenticated, getAccessTokenSilently]);

    if (userPermissions === null) return false; 

    const permissionsArray = Array.isArray(requiredPermissions) ? requiredPermissions : [requiredPermissions];
    // שינוי ל-some: אם למשתמש יש לפחות אחת מההרשאות הנדרשות
    return permissionsArray.some(p => userPermissions.includes(p));
};