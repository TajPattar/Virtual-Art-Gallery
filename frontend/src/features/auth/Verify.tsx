import React from 'react';
import { useVerifyTokenQuery } from '@/features/auth/authApi';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';


const ProtectedRouteTest: React.FC = () => {
  const { data, error, isLoading, isSuccess, isError, refetch } = useVerifyTokenQuery();
  // if authMiddleware is added to a backend route, then the backend route will return isSuccess = true if everything goes well (including valid token).
  // if the token is invalid, then it will return isError = true

  if (isLoading) {
    return <p>Checking login status</p>;
  }

  if (isSuccess && data?.valid && data.jwtUserPayload && data.jwtUserPayload.userId && data.jwtUserPayload.username && data.user) {
    return (
      <div>
        <p>You are logged in.</p>
        <p>User ID (from JWT access token): {data.jwtUserPayload.userId}</p>
        <p>Username (from JWT access token): {data.jwtUserPayload.username}</p>
        <p>iat (from JWT access token): {data.jwtUserPayload.iat}</p>
        <p>exp (from JWT access token): {data.jwtUserPayload.exp}</p>
        <p>User object:</p>
        <p>Username: {data.user.username}</p>
        {data.user.bio && <p>Bio: {data.user.bio}</p>}
        {data.user.image && <p>Image: {data.user.image}</p>}
      </div>
    )
  } else if (isSuccess) {
    // console.log('Debug - Auth data:', data);
    return (
      <div>
        <p>You are logged in. No user data available</p>
        <p>Debug info:</p>
        <pre>{JSON.stringify(data, null, 2)}</pre>
      </div>
    );
  }

  if (isError) {
    const fbqErr = error as FetchBaseQueryError;
    const statusCode = typeof fbqErr.status === 'number' ? fbqErr.status : null;

    if (statusCode === 401 || statusCode === 403) {
      return <p>You are not logged in (status {statusCode}).</p>;
    }

    return <p>Unexpected error (status {statusCode ?? 'unknown'}).</p>;
  }

  return null; // shouldn't happen
};

export default ProtectedRouteTest;