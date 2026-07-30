import { useEffect, useState } from "react";

// Use environment variables for API URLs in production
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

function App() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Login with Google
  const login = () => {
    window.location.href = `${API_BASE_URL}/auth/google`;
  };

  // Logout
  const logout = async () => {
    try {
      await fetch(`${API_BASE_URL}/logout`, { credentials: "include" });
      setProfile(null);
    } catch (err) {
      console.error("Failed to logout:", err);
    }
  };

  // Fetch user profile from backend
  const fetchProfile = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/profile`, {
        credentials: "include", // Essential for sending/receiving HttpOnly cookies
      });

      if (res.ok) {
        const data = await res.json();
        // Fixed: The backend returns user attributes at root level (data.name, not data.user.name)
        setProfile(data);
      } else {
        setProfile(null);
      }
    } catch (err) {
      console.error("Failed to fetch profile:", err);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <p className="text-gray-500 text-lg">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white p-4">
      {!profile ? (
        <div className="bg-white text-gray-800 p-8 rounded-xl shadow-lg flex flex-col items-center">
          <h1 className="text-2xl font-bold mb-6">Login to Your Account</h1>
          <button
            onClick={login}
            className="bg-blue-600 hover:bg-blue-700 transition text-white px-6 py-3 rounded-lg font-medium flex items-center gap-3 shadow-md"
          >
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg"
              alt="Google logo"
              className="w-5 h-5 bg-white rounded-full p-0.5"
            />
            Login with Google
          </button>
        </div>
      ) : (
        <div className="bg-white text-gray-800 p-8 rounded-xl shadow-lg flex flex-col items-center gap-4">
          {/* Display avatar if available */}
          {profile.picture && (
            <img
              src={profile.picture}
              alt={profile.name}
              className="w-20 h-20 rounded-full border-2 border-indigo-500"
              referrerPolicy="no-referrer"
            />
          )}
          {/* Fixed property accessors */}
          <h2 className="text-2xl font-bold">Welcome, {profile.name}</h2>
          <p className="text-gray-600">{profile.email}</p>
          <button
            onClick={logout}
            className="bg-red-500 hover:bg-red-600 transition text-white px-5 py-2 rounded-lg font-medium shadow-sm mt-2"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
}

export default App;