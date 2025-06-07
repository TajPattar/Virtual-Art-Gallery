// Citation: https://www.geeksforgeeks.org/react-hook-form-create-basic-reactjs-registration-and-login-form/
// Citation: https://www.youtube.com/watch?v=brcHK3P6ChQ

import React, { useState } from "react";
// import { Navigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { userLoggedIn } from "./authslice";
import { useNavigate } from "react-router-dom";

const debugModeOn = false;


function Login(): any {
    const dispatch = useDispatch();
    const navigate = useNavigate();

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
        if (isLoginSuccessful) {
            if (email != null && email != "") {
                dispatch(userLoggedIn({user: email }));
                if (debugModeOn) {
                    alert("Registration Successful - You are now logged in.");
                }
                navigate("/users/1/images"); // TODO: change to homepage.
            }
        }

    };

    return (
        <>
            <p className="title">Login</p>
            <form className="Login" onSubmit={handleSubmit}>

                <div style={{ marginBottom: "10px" }}>
                    <label htmlFor="email" style={{ marginRight: "36px" }}>Email:</label>
                    <input type="email" name="email" id="email" required />
                </div>

                <div style={{ marginBottom: "10px" }}>
                    <label htmlFor="password" style={{ marginRight: "10px" }}>Password:</label>
                    <input type="password" name="password" id="password" required />
                </div>

                <div>
                    <input
                        type="submit"
                        value="Login"
                        style={{
                            backgroundColor: "#a1eafb",
                            cursor: "pointer",
                            padding: "6px 12px",
                            border: "1px solid #ccc"
                        }}
                    />
                </div>

                <div>
                    <p>Don't have an account? <a href="/register" style={{ color: "blue", textDecoration: "underline" }}>Register here</a></p>
                </div>
            </form>
        </>
    );
}
export default Login