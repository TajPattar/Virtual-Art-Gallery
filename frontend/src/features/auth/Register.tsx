// Citation: https://www.geeksforgeeks.org/react-hook-form-create-basic-reactjs-registration-and-login-form/
// Citation: https://www.youtube.com/watch?v=brcHK3P6ChQ
import React, { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { userLoggedIn } from "./authslice";
import { useNavigate } from "react-router-dom";
import { selectUserByEmail, userAdded } from "../users/usersslice";

const debugModeOn = true;

function Register(): any {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    // const [loggedIn, setLoggedIn] = useState(false);
    
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const form = e.currentTarget;
        const formData = new FormData(form)
        const username = formData.get("username")?.toString();
        const email = formData.get("email")?.toString();
        const password = formData.get("password")?.toString();

        // TODO: API call to backend
        // const isLoginSuccessful = true;

        // TODO: Redirect to Logged in page
        // <Navigate to="/" />
        if (email && password && username && email.length > 0) {
            dispatch(userAdded({email, username, password}))
            // const user = useAppSelector(state => selectUserByEmail(state, email))
            // if (user) {
                dispatch(userLoggedIn({user: 1 + ""}));
                if (debugModeOn) {
                    alert("Registration Successful - You are now logged in");
                }
                navigate(`/users/1/images`); // TODO: change to homepage.
            // }
        }
    };

    return (
        <div style={{textAlign:'center'}}>
            <h2>Register</h2>
            <form className="Register" onSubmit={handleSubmit}>
                <div style={{ marginBottom: "10px" }}>
                    <label htmlFor="username" style={{ marginRight: "10px" }}>Username:</label>
                    <input type="text" name="username" id="username" required />
                </div>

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
                        value="Register"
                        style={{
                            backgroundColor: "#a1eafb",
                            cursor: "pointer",
                            padding: "6px 12px",
                            border: "1px solid #ccc"
                        }}
                    />
                </div>

                <div>
                    <p>Already have an account? <a href="/login" style={{ color: "blue", textDecoration: "underline" }}>Login here</a></p>
                </div>
            </form>
        </div>
    );
}
export default Register