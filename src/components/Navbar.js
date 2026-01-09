import { NavLink, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setShowDropdown(false);
    navigate("/");
  };

  const base =
    "px-3 py-2 rounded-md text-sm font-medium transition hover:bg-slate-200";
  const active = "bg-blue-600 text-white hover:bg-blue-700";

  return (
    <nav className="bg-white shadow">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 lg:px-16 h-16 flex justify-between items-center">
        <NavLink
          to="/"
          className="text-xl font-bold text-blue-600 hover:text-blue-700"
        >
          HealthTrack
        </NavLink>

        <div className="flex items-center gap-4">
          <div className="space-x-2">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `${base} ${isActive ? active : "text-slate-700"}`
              }
            >
              Home
            </NavLink>

            <NavLink
              to="/about"
              className={({ isActive }) =>
                `${base} ${isActive ? active : "text-slate-700"}`
              }
            >
              About
            </NavLink>

            <NavLink
              to="/features"
              className={({ isActive }) =>
                `${base} ${isActive ? active : "text-slate-700"}`
              }
            >
              Features
            </NavLink>

            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `${base} ${isActive ? active : "text-slate-700"}`
              }
            >
              Dashboard
            </NavLink>

            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `${base} ${isActive ? active : "text-slate-700"}`
              }
            >
              Contact
            </NavLink>
          </div>

          {/* User Menu */}
          <div className="relative">
            {user ? (
              <>
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="px-3 py-2 rounded-md text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition"
                >
                  {user.firstName} ▼
                </button>
                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-200 z-50">
                    <div className="px-4 py-2 border-b border-slate-200 text-sm text-slate-600">
                      {user.email}
                    </div>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 transition"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </>
            ) : (
              <NavLink
                to="/auth"
                className={({ isActive }) =>
                  `${base} ${isActive ? active : "text-slate-700"}`
                }
              >
                Sign In
              </NavLink>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
