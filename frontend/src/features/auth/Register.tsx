// Citation: https://www.geeksforgeeks.org/react-hook-form-create-basic-reactjs-registration-and-login-form/
// Citation: https://www.youtube.com/watch?v=brcHK3P6ChQ

import React, { JSX } from "react";
// import { Navigate } from "react-router-dom";
import { userLoggedIn, selectIsAuthenticated } from "./authslice";
import { Link, useNavigate } from "react-router-dom";
import { useAppSelector, useAppDispatch } from "@/app/hooks";
import { useRegisterMutation } from "./authApi";
import LoadingButton from "@/components/buttons/LoadingButton";
import { toast } from "react-toastify";
import { validateTextInput } from "../validation/validation";

const debugModeOn = false;
const API_BASE_URL = (import.meta as any).env.VITE_API_BASE_URL || "http://localhost:5001";

// RTK Query error types
interface RTKQueryError {
    status: number;
    data?: any;
}

interface SerializedError {
    message?: string;
    code?: string;
}

function Register(): JSX.Element {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    // const [loggedIn, setLoggedIn] = useState(false);
    const isAuthenticated = useAppSelector(selectIsAuthenticated); // Referenced NavBar.tsx

    // Hook
    const [registerMutation, { data, error, isLoading: isRegistering }] = useRegisterMutation(); // where "data" = AuthResponse (if API call successful), "error" = error info if API call fails, "isLoading" = is request in progress?

    const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const form = e.currentTarget;
        const formData = new FormData(form)
        const username = formData.get("username")?.toString();
        const password = formData.get("password")?.toString();

        if (username && password) {
            if (!validateTextInput(username, "Username", false)) {
                return;
            }

            try {
                // call the API
                const response = await registerMutation({ username, password }).unwrap();

                const { token, user } = response; // response is of type AuthResponse

                dispatch(userLoggedIn({
                    user: user,
                    token: token
                }))

                toast("Registration successful. Welcome to the Virtual Art Gallery!", {
                    type: "success"
                });
                navigate(`/users/${user._id}/images`);
            } catch (err) {
                let errorMessage;

                if (err && typeof err === 'object' && 'status' in err) {
                    const rtkError = err as RTKQueryError;
                    if (rtkError.status === 409) {
                        errorMessage = "Username already taken. Please choose another username.";
                    } else {
                        errorMessage = "Unable to register. Please try again later.";
                    }
                } else {
                    errorMessage = "Unable to register. Please try again later.";
                }

                console.error('Registration failed', err);
                toast(errorMessage, { type: "error" });
            }
        }

    };

    return (
        <div className="text-center">
            <h2 className="my-3">Register</h2>
            {!isAuthenticated ? (
                <form className="Register mx-auto" style={{ maxWidth: "400px" }} onSubmit={handleRegister}>
                    <div className="form-group row mb-3">
                        <label htmlFor="username" className="col-4 col-form-label text-start px-5">Username:</label>
                        <div className="col-8">
                            <input type="text" name="username" id="username" required className="form-control" />
                        </div>
                    </div>
                    <div className="form-group row mb-3">
                        <label htmlFor="password" className="col-4 col-form-label text-start px-5">Password:</label>
                        <div className="col-8">
                            <input type="password" name="password" id="password" required className="form-control" />
                        </div>
                    </div>
                    <div className="mb-2">
                        <LoadingButton
                            className="btn btn-primary"
                            type="submit"
                            isLoading={isRegistering}
                        >
                            Register
                        </LoadingButton>
                    </div>

                    <div>
                        <p>Already have an account? <Link to="/login">Login here</Link></p>
                    </div>
                </form>
            ) : (
                <p>You are already logged in. <Link to="/">Go to home page</Link></p>
            )}
        </div>
    );
}
export default Register
