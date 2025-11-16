import React, { useState } from "react";
import "./Settings.css";

function Settings() {
  const [theme, setTheme] = useState("light");
  const [profile, setProfile] = useState({
    name: "Teacher Name",
    email: "teacher@example.com",
  });
  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  });

  const handleThemeToggle = () => {
    setTheme(theme === "light" ? "dark" : "light");
    document.body.className = theme === "light" ? "dark-mode" : "";
  };

  const handleProfileChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  const handleSaveProfile = () => {
    alert("✅ Profile updated successfully!");
  };

  const handleChangePassword = () => {
    if (passwords.new !== passwords.confirm) {
      alert("⚠️ New passwords do not match!");
      return;
    }
    alert("🔒 Password changed successfully!");
  };

  return (
    <div className={`settings-container ${theme}`}>
      <h1>Settings</h1>

      {/* Profile Section */}
      <div className="settings-card">
        <h2>Profile Information</h2>
        <div className="form-group">
          <label>Full Name</label>
          <input
            type="text"
            name="name"
            value={profile.name}
            onChange={handleProfileChange}
          />
        </div>
        <div className="form-group">
          <label>Email Address</label>
          <input
            type="email"
            name="email"
            value={profile.email}
            onChange={handleProfileChange}
          />
        </div>
        <button className="save-btn" onClick={handleSaveProfile}>
          Save Changes
        </button>
      </div>

      {/* Password Section */}
      <div className="settings-card">
        <h2>Change Password</h2>
        <div className="form-group">
          <label>Current Password</label>
          <input
            type="password"
            name="current"
            value={passwords.current}
            onChange={handlePasswordChange}
          />
        </div>
        <div className="form-group">
          <label>New Password</label>
          <input
            type="password"
            name="new"
            value={passwords.new}
            onChange={handlePasswordChange}
          />
        </div>
        <div className="form-group">
          <label>Confirm New Password</label>
          <input
            type="password"
            name="confirm"
            value={passwords.confirm}
            onChange={handlePasswordChange}
          />
        </div>
        <button className="save-btn" onClick={handleChangePassword}>
          Change Password
        </button>
      </div>

      {/* Theme Section */}
      <div className="settings-card">
        <h2>App Theme</h2>
        <p>Current theme: <strong>{theme}</strong></p>
        <button className="theme-btn" onClick={handleThemeToggle}>
          Switch to {theme === "light" ? "Dark" : "Light"} Mode
        </button>
      </div>
    </div>
  );
}

export default Settings;
