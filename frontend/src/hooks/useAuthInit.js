// // hooks/useAuthInit.js
// import { useEffect, useState } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
// import { baseQueryWithAuth } from '@/api/api'; // Import your existing baseQueryWithAuth
// import { setAuthFromToken } from '@/features/auth/authslice';

// export const useAuthInit = () => {
//   const [isLoading, setIsLoading] = useState(true);
//   const dispatch = useDispatch();
//   const getState = useSelector((state) => state);

//   useEffect(() => {
//     const initializeAuth = async () => {
//       try {
//         // Create the API object that baseQueryWithAuth expects
//         const api = {
//           dispatch,
//           getState: () => getState,
//           extra: undefined,
//           requestId: 'auth-init',
//           signal: new AbortController().signal,
//         };

//         // Use your existing baseQueryWithAuth - it will handle refresh automatically!
//         const result = await baseQueryWithAuth(
//           { url: '/auth/verify', method: 'POST' },
//           api,
//           {}
//         );

//         if (result.data && result.data.valid && result.data.user) {
//           dispatch(setAuthFromToken({ user: result.data.user }));
//         }
//         // If baseQueryWithAuth couldn't get a valid token (even after refresh attempt),
//         // the user will already be logged out by the baseQueryWithAuth logic
        
//       } catch (error) {
//         console.error('Auth initialization error:', error);
//         // Don't dispatch userLoggedOut here - let baseQueryWithAuth handle it
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     initializeAuth();
//   }, [dispatch, getState]);

//   return { isLoading };
// };