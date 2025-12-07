import React from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { jwtDecode } from 'jwt-decode';

export const usePermission = (requiredPermissions) => {
    const { isAuthenticated, getAccessTokenSilently } = useAuth0();
    const [userPermissions, setUserPermissions] = React.useState([]);

    React.useEffect(() => {
        if (!isAuthenticated) return;

        const fetchPermissions = async () => {
            try {
                const token = await getAccessTokenSilently({
                    authorizationParams: {
                        audience: 'https://abiroteam.com/api', 
                        scope: 'openid profile email read:current_user update:current_user_metadata'
                    }
                });
                
                const decodedToken = jwtDecode(token);
                const permissions = decodedToken.permissions || [];
                
                setUserPermissions(permissions);
            } catch (error) {
                console.error("Failed to load permissions for hook:", error);
                setUserPermissions([]);
            }
        };
        fetchPermissions();
    }, [isAuthenticated, getAccessTokenSilently]);

    if (!isAuthenticated || userPermissions.length === 0) {
        return false;
    }

    const permissionsArray = Array.isArray(requiredPermissions) ? requiredPermissions : [requiredPermissions];

    return permissionsArray.every(permission => userPermissions.includes(permission));
};