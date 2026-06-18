import { FaStore, FaSignOutAlt, FaUserCircle } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="w-full bg-white shadow sticky top-0 z-40">
      <div className="container flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-3 no-underline">
            <div className="p-2 bg-primary text-white rounded-full">
              <FaStore />
            </div>
            <div>
              <div className="text-sm text-gray-500">Store Rating</div>
              <div className="font-semibold text-lg">Store Rating</div>
            </div>
          </Link>

          <nav className="hidden md:flex gap-3 ml-6">
            <Link to="/" className="text-gray-600 hover:text-gray-900">Home</Link>
            <Link to="/stores" className="text-gray-600 hover:text-gray-900">Stores</Link>
            <Link to="/stores" className="text-gray-600 hover:text-gray-900">Ratings</Link>
            {!user && <Link to="/login" className="text-gray-600 hover:text-gray-900">Login</Link>}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <div className="flex items-center gap-2">
                <FaUserCircle className="text-2xl text-gray-700" />
                <div className="text-right">
                  <div className="font-medium">{user.name}</div>
                  <div className="text-xs text-gray-500">{user.role}</div>
                </div>
              </div>
              <button onClick={logout} className="btn-primary flex items-center gap-2">
                <FaSignOutAlt /> Logout
              </button>
            </>
          ) : (
            <div className="flex gap-2">
              <Link to="/login" className="btn-primary">Login</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
