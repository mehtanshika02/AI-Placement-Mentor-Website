import { Link, useLocation } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export function Navbar() {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Home' },
    { path: '/resume', label: 'Resume' },
    { path: '/interview', label: 'Interview' },
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/confidence', label: 'Confidence Coach' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/50" aria-label="Main navigation">
      <div className="max-w-7xl mx-auto px-8 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="relative">
              <div className="absolute inset-0 bg-neon-primary/20 blur-xl rounded-full" />
              <Sparkles className="w-8 h-8 text-neon-primary relative z-10" />
            </div>
            <span className="text-xl font-semibold text-gradient-primary">
              AI Placement Mentor
            </span>
          </Link>

          <div className="flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`
                  px-6 py-2 rounded-xl transition-all duration-300
                  ${
                    isActive(item.path)
                      ? 'text-neon-primary relative'
                      : 'text-text-muted hover:text-text'
                  }
                `}
              >
                {item.label}
                {isActive(item.path) && (
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-gradient-primary rounded-full glow-blue-soft" />
                )}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <button type="button" aria-label="Sign in" className="px-6 py-2 text-text-muted hover:text-text transition-colors">
              Sign In
            </button>
            <Link to="/resume" className="px-6 py-2 rounded-xl gradient-primary text-bg font-medium hover:opacity-90 transition-all glow-blue-soft" aria-label="Get started">
              Get Started
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
