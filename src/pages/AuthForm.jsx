import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AuthForm.css";

function AuthForm() {
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();

  const toggleForm = () => setIsLogin(!isLogin);

const handleSubmit = async (e) => {
  e.preventDefault();

  const full_name = !isLogin ? e.target[0].value : null;
  const email = isLogin ? e.target[0].value : e.target[1].value;
  const password = isLogin ? e.target[1].value : e.target[2].value;

  const endpoint = isLogin ? "login" : "register";

  try {
    const res = await fetch(`http://localhost:5000/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name, email, password }),
    });

    const data = await res.json();
    alert(data.message);

    if (res.ok && isLogin) {
      navigate("/home");
    } else if (res.ok && !isLogin) {
      setIsLogin(true);
    }
  } catch (err) {
    alert("Error connecting to server!");
    console.error(err);
  }
};
    

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>{isLogin ? "Welcome Back" : "Create Account"}</h2>
        <p>{isLogin ? "Log in to access your dashboard" : "Register to get started"}</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="input-group">
              <label>Full Name</label>
              <input name="fullName" type="text" placeholder="Enter your full name" required />
            </div>
          )}

          <div className="input-group">
            <label>Email</label>
            <input name="email" type="email" placeholder="Enter your email" required />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input name="password" type="password" placeholder="Enter your password" required />
          </div>

          {!isLogin && (
            <div className="input-group">
              <label>Confirm Password</label>
              <input name="Cpassword" type="password" placeholder="Confirm your password" required />
            </div>
          )}

          <button type="submit" className="auth-btn">
            {isLogin ? "Login" : "Register"}
          </button>
        </form>

        <p className="switch-text">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <button onClick={toggleForm} className="switch-btn">
            {isLogin ? "Register" : "Login"}
          </button>
        </p>
      </div>
    </div>
  );
}

export default AuthForm;
