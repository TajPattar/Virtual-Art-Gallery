import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { restoreUserFromStorage } from '@/features/auth/authslice';
import { baseQueryWithAuth } from '@/api/baseQueryWithAuth';

// This component should be at the root of your app
const AppInitializer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const dispatch = useDispatch();

    useEffect(() => {
        const initializeAuth = async () => {
            // First, restore any saved user data from localStorage
            dispatch(restoreUserFromStorage());

            // Then attempt to refresh the token using the httpOnly cookie
            try {
                const result = await baseQueryWithAuth(
                    { url: '/auth/refresh', method: 'POST' },
                    { dispatch, getState: () => ({}) } as any,
                    {}
                );
                
                // If refresh succeeds, the baseQueryWithAuth will automatically
                // dispatch userLoggedIn with the new token and user data
                console.log('Token refresh successful');
            } catch (error) {
                console.log('Token refresh failed - user needs to log in');
                // This is fine - user just needs to log in
            }
        };

        initializeAuth();
    }, [dispatch]);

    return <>{children}</>;
};

export default AppInitializer;
