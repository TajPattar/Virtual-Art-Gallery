// Citation: https://www.geeksforgeeks.org/react-hook-form-create-basic-reactjs-registration-and-login-form/
// Citation: https://www.youtube.com/watch?v=brcHK3P6ChQ

import React, { useState } from "react";
// import { Navigate } from "react-router-dom";
import { userLoggedIn } from "./authslice";
import { Link, useNavigate } from "react-router-dom";
import { useAppSelector, useAppDispatch } from "@/app/hooks";
import { useLoginMutation } from "./authApi";

const debugModeOn = false;
const API_BASE_URL = (import.meta as any).env.VITE_API_BASE_URL || "http://localhost:3000";


function Login(): any {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    // const [loggedIn, setLoggedIn] = useState(false);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const form = e.currentTarget;
        const formData = new FormData(form)
        const username = formData.get("username")?.toString();
        const password = formData.get("password");

        // API call to backend
        const [token, {data}] = useLoginMutation(); // destructuring

        if (error) {
            alert("Username or password is incorret")
        }


        // TODO: Redirect to Logged in page
        // <Navigate to="/" />
        if (username && password) {
            if (isLoginSuccessful) {
                // dispatch(userLoggedIn({ user: 1 + "" }));
                dispatch(userLoggedIn({ user: "6862ed415ecf3fced61df50e" }));
                if (debugModeOn) {
                    alert("Registration Successful - You are now logged in");
                }
                navigate(`/users//images`); // TODO: change to homepage.
            }
        }

    };

    return (
        <div className="text-center">
            <h2 className="my-3">Login</h2>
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
                    <input
                        className="btn btn-primary"
                        type="submit"
                        value="Login"
                    />
                </div>
                <div>
                    <p>Don't have an account? <Link to="/register">Register here</Link></p>
                </div>
            </form>
        </div>
    );
}
export default Login