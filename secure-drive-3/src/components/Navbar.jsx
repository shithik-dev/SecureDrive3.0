import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useWeb3 } from '../context/Web3Context.jsx';

const navLinks = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/upload', label: 'Upload' },
];

const linkClass =
  'rounded-md px-3 py-2 text-sm font-medium transition-colors duration-200';

const MetaMaskButton = () => {
  const { account, connectWallet, isConnecting, isMetaMaskInstalled, error } = useWeb3();
  const shortenedAccount =
    account && `${account.slice(0, 6)}...${account.slice(account.length - 4)}`;
  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={connectWallet}
        disabled={isConnecting || !isMetaMaskInstalled}
        className="rounded-md bg-sd-secondary px-4 py-2 text-sm font-semibold text-white transition hover:bg-sd-primary disabled:cursor-not-allowed disabled:opacity-60"
      >
        {account ? shortenedAccount : isConnecting ? 'Connecting...' : 'Connect Wallet'}
      </button>
      {!isMetaMaskInstalled ? (
        <a
          href="https://metamask.io/download/"
          target="_blank"
          rel="noreferrer"
          className="text-xs text-red-400 hover:text-red-300"
        >
          Install MetaMask
        </a>
      ) : error ? (
        <span className="text-xs text-red-400">{error}</span>
      ) : null}
    </div>
  );
};

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const { account } = useWeb3();

  const mergedLinks = useMemo(() => {
    return [...navLinks];
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/signin');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/5 bg-slate-950/60 backdrop-blur-xl">
      <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <NavLink
          to="/dashboard"
          className="text-lg font-semibold text-white transition hover:text-sd-secondary"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-sd-secondary/20 to-sd-primary/20 px-3 py-1 text-sm font-medium text-sd-secondary shadow-inner">
            <span className="h-2 w-2 rounded-full bg-sd-secondary shadow-lg shadow-sd-secondary/60" />
            Secure Drive 3.0
          </span>
        </NavLink>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            {mergedLinks.map(({ path, label }) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `${linkClass} ${
                    isActive
                      ? 'bg-sd-primary/20 text-sd-secondary'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <MetaMaskButton />
            {isAuthenticated ? (
              <>
                <div className="hidden text-sm text-slate-300 sm:block">
                  <p className="font-semibold text-slate-200">{user?.name}</p>
                  <p className="text-xs text-slate-400">
                    {user?.email}
                    {account ? ` • ${account.slice(0, 6)}...${account.slice(-4)}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-md border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-sd-secondary hover:text-white"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <NavLink
                  to="/signin"
                  className={({ isActive }) =>
                    `${linkClass} ${
                      isActive
                        ? 'bg-sd-primary/20 text-sd-secondary'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`
                  }
                >
                  Sign In
                </NavLink>
                <NavLink
                  to="/signup"
                  className={({ isActive }) =>
                    `${linkClass} ${
                      isActive
                        ? 'bg-sd-primary/20 text-sd-secondary'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`
                  }
                >
                  Sign Up
                </NavLink>
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;

