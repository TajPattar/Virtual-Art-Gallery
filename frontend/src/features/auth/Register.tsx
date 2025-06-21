// Citation: https://www.geeksforgeeks.org/react-hook-form-create-basic-reactjs-registration-and-login-form/
// Citation: https://www.youtube.com/watch?v=brcHK3P6ChQ
import React, { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { userLoggedIn } from "./authslice";
import { Link, useNavigate } from "react-router-dom";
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
        const isLoginSuccessful = true;

        // TODO: Redirect to Logged in page
        // <Navigate to="/" />
        if (email && password && username) {
            if (isLoginSuccessful) {
                dispatch(userAdded({ email, username, password }))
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
            <h2 className="my-3">Register</h2>
            <form className="Register mx-auto" style={{ maxWidth: "400px" }} onSubmit={handleSubmit}>
                <div className="form-group row mb-3">
                    <label htmlFor="username" className="col-4 col-form-label text-start px-5">Username:</label>
                    <div className="col-8">
                        <input type="text" name="username" id="username" required className="form-control" />
                    </div>
                </div>
                <div className="form-group row mb-3">
                    <label htmlFor="email" className="col-4 col-form-label text-start px-5">Email:</label>
                    <div className="col-8">
                        <input type="email" name="email" id="email" required className="form-control" />
                    </div>
                </div>
                <div className="form-group row mb-3">
                    <label htmlFor="password" className="col-4 col-form-label text-start px-5">Password:</label>
                    <div className="col-8">
                        <input type="password" name="password" id="password" required className="form-control" />
                    </div>
                </div>
                <div className="mb-2">
                    <input
                        className="btn btn-primary"
                        type="submit"
                        value="Register"
                    />
                </div>

                <div>
                    <p>Already have an account? <Link to="/login">Login here</Link></p>
                </div>
            </form>
        </div>
    );
}
export default Register