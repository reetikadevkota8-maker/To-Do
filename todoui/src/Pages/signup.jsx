import { useState, useContext } from "react";
import { Link } from "react-router-dom";
import apiClient from "../API/apiClient";
import { AuthContext } from "../Context/authContext";
import AuthLayout from "./AuthLayout";

export default function Signup() {
    const { login } = useContext(AuthContext);
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
    });
    const [formError, setFormError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
        setFormError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            setFormError("Your passwords do not match.");
            return;
        }

        try {
            await apiClient.post("/auth/signup", {
                username: formData.username,
                email: formData.email,
                password: formData.password,
            });
            const res = await apiClient.post("/auth/login", {
                identifier: formData.email,
                password: formData.password,
            });
            login(res.data.token);
        } catch (error) {
            console.error(error.response?.data || error.message);
            setFormError(
                error.response?.data?.message || "Signup failed. Please try again."
            );
        }
    };

    return (
        <AuthLayout>
            <div className="signup-form-wrap">
                <div className="form-heading">
                    <span className="eyebrow">Get started</span>
                    <h2>Create your Taskora account</h2>
                    <p>Set up your space and make progress.</p>
                </div>
                <form className="signup-form" onSubmit={handleSubmit}>
                    <label htmlFor="signup-username">Name</label>
                    <input
                        id="signup-username"
                        name="username"
                        autoComplete="username"
                        value={formData.username}
                        onChange={handleChange}
                        placeholder="Your name"
                        required
                    />
                    <label htmlFor="signup-email">Email address</label>
                    <input
                        id="signup-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        required
                    />
                    <label htmlFor="signup-password">Password</label>
                    <input
                        id="signup-password"
                        name="password"
                        type="password"
                        autoComplete="new-password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Create a password"
                        required
                    />
                    <label htmlFor="signup-confirm-password">Confirm password</label>
                    <input
                        id="signup-confirm-password"
                        name="confirmPassword"
                        type="password"
                        autoComplete="new-password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="Enter your password again"
                        required
                    />
                    {formError && (
                        <p className="form-message form-error" role="alert">
                            {formError}
                        </p>
                    )}
                    <button className="create-account-button" type="submit">
                        Create account <span aria-hidden="true">→</span>
                    </button>
                    <p className="auth-switch">
                        Already have an account? <Link to="/login">Log in</Link>
                    </p>
                    <p className="terms-copy">
                        Create an account to organize your tasks and plans.
                    </p>
                </form>
            </div>
        </AuthLayout>
    );
}
