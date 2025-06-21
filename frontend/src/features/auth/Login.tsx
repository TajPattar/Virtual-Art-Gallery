// Citation: https://www.geeksforgeeks.org/react-hook-form-create-basic-reactjs-registration-and-login-form/
// Citation: https://www.youtube.com/watch?v=brcHK3P6ChQ

import React, { useState } from "react";
// import { Navigate } from "react-router-dom";
import { userLoggedIn } from "./authslice";
import { Link, useNavigate } from "react-router-dom";
import { useAppSelector, useAppDispatch } from "@/app/hooks";
import { selectUserByEmail } from "../users/usersslice";

const debugModeOn = false;


function Login(): any {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    // const [loggedIn, setLoggedIn] = useState(false);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const form = e.currentTarget;
        const formData = new FormData(form)
        const email = formData.get("email")?.toString();
        const password = formData.get("password");

        // TODO: API call to backend
        const isLoginSuccessful = true;

        // TODO: Redirect to Logged in page
        // <Navigate to="/" />
        if (email && password) {
            if (isLoginSuccessful) {
                dispatch(userLoggedIn({ user: 1 + "" }));
                if (debugModeOn) {
                    alert("Registration Successful - You are now logged in");
                }
                navigate(`/users/1/images`); // TODO: change to homepage.
            }
        }

    };

    return (
        <div className="text-center">
            <h2 className="my-3">Login</h2>
            <form className="Login mx-auto" style={{ maxWidth: "400px" }} onSubmit={handleSubmit}>
                <div className="form-group row mb-3">
                    <label htmlFor="email" className="col-4 col-form-label text-start px-5">Email:</label>
                    <div className="col-8">
                        <input type="email" name="email" id="email" required className="form-control" />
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