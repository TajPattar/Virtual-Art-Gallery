import React from 'react';
import { useVerifyTokenQuery } from '@/features/auth/authApi';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

const ProtectedRouteTest: React.FC = () => {
  const { data, error, isLoading, isSuccess, isError, refetch } = useVerifyTokenQuery();

  if (isLoading) {
    return <p>Checking login status</p>;
  }

  if (isSuccess && data?.valid) {
    return <p>You are logged in.</p>;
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