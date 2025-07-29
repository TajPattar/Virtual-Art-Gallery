// Citation: https://www.geeksforgeeks.org/react-hook-form-create-basic-reactjs-registration-and-login-form/
// Citation: https://www.youtube.com/watch?v=brcHK3P6ChQ

import React, { JSX } from "react";
// import { Navigate } from "react-router-dom";
import { userLoggedIn, selectIsAuthenticated } from '@/features/auth/authslice'
import { Link, useNavigate } from "react-router-dom";
import { useAppSelector, useAppDispatch } from "@/app/hooks";
import { useLoginMutation } from "./authApi";
import { toast } from "react-toastify";
import LoadingButton from "@/components/buttons/LoadingButton";
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from "@/api/api";

const debugModeOn = false;
const API_BASE_URL = (import.meta as any).env.VITE_API_BASE_URL || "http://localhost:5001";

function Login(): JSX.Element {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    // const [loggedIn, setLoggedIn] = useState(false);
    const isAuthenticated = useAppSelector(selectIsAuthenticated); // Referenced NavBar.tsx

    // Hook for URL parameters
    const [searchParams, setSearchParams] = useSearchParams();

    // Hook
    const [loginMutation, { data, error, isLoading: isLoggingIn }] = useLoginMutation(); // where "data" = AuthResponse (if API call successful), "error" = error info if API call fails, "isLoading" = is request in progress?

    // Check for expired session parameter and show toast
    useEffect(() => {
        if (searchParams.get('expired') === 'true') {
            toast("Your session has expired. Please login again.", { type: "error" });
            // Clean up the URL parameter
            // searchParams.delete('expired');
            setSearchParams(searchParams);
        }
    }, [searchParams, setSearchParams]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const form = e.currentTarget;
        const formData = new FormData(form)
        const username = formData.get("username")?.toString();
        const password = formData.get("password")?.toString();

        if (username && password) {
            try {
                // call the API
                const response = await loginMutation({ username, password }).unwrap();
                const { token, user } = response; // response is of type AuthResponse

                dispatch(userLoggedIn({
                    user: user,
                    token: token
                }));
                dispatch(api.util.resetApiState());

                navigate(`/users/${user._id}/images`);
            } catch (err: any) {
                console.error('Login failed', err);
                const statusCode = err.status;
                let message;

                if (statusCode === 401) {
                    message = "Username or password is incorrect.";
                } else {
                    message = "Unable to log in. Please try again later."
                }

                toast(message, { type: "error" });
            }
        }

    };

    return (
        <div className="text-center">
            <h2 className="my-3">Login</h2>
            {!isAuthenticated ? (
                <form className="Login mx-auto" style={{ maxWidth: "400px" }} onSubmit={handleSubmit}>
                    <div className="form-group row mb-3">
                        <label htmlFor="username" className="col-4 col-form-label text-start px-5">Username:</label>
                        <div className="col-8">
                            <input type="string" name="username" id="username" required className="form-control" />
                        </div>
                    </div>
                    <div className="form-group row mb-4">
                        <label htmlFor="password" className="col-4 col-form-label text-start px-5">Password:</label>
                        <div className="col-8">
                            <input type="password" name="password" id="password" required className="form-control" />
                        </div>
                    </div>
                    <div className="mb-2">
                        <LoadingButton
                            className="btn btn-primary"
                            type="submit"
                            isLoading={isLoggingIn}
                        >
                            Login
                        </LoadingButton>
                    </div>
                    <div>
                        <p>Don't have an account? <Link to="/register">Register here</Link></p>
                    </div>
                </form>
            ) : (
                <p>You are already logged in. <Link to="/">Go to home page</Link></p>
            )}
        </div>
    );
}
export default Login