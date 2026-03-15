import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Search, User, LogOut, ShoppingCart } from "lucide-react";
import logo from "@/assets/logo.jpg";
import { useCustomerAuth } from "@/hooks/use-customer-auth";

const navLinks = [
  { path: "/", label: "الرئيسية" },
  { path: "/categories", label: "التصنيفات" },
  { path: "/auctions", label: "المزاد" },
  { path: "/offers", label: "العروض" },
  { path: "/mystery-box", label: "صندوق المفاجآت" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { user, isAuthenticated, logout } = useCustomerAuth();

  return (
    <nav className="nav-glass">
      <div className="container-app">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <img src={logo} alt="أمازون عمو سعودي" className="h-10 sm:h-14 w-auto rounded-lg" />
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-semibold transition-colors duration-200 ${
                  location.pathname === link.path
                    ? "text-primary"
                    : "text-foreground/70 hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Search & Icons */}
          <div className="hidden md:flex items-center gap-4">
            <Link to="/search" className="p-2 rounded-xl hover:bg-secondary transition-colors">
              <Search size={20} className="text-foreground/70" />
            </Link>
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link to="/cart" className="p-2 rounded-xl hover:bg-secondary transition-colors text-foreground/80" title="سلة المشتريات">
                  <ShoppingCart size={18} />
                </Link>
                <span className="text-sm font-semibold text-foreground/80 flex items-center gap-1.5">
                  <User size={16} className="text-primary" />
                  {user?.name}
                </span>
                <button
                  onClick={logout}
                  className="p-2 rounded-xl hover:bg-secondary transition-colors text-foreground/70"
                  title="تسجيل الخروج"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <Link to="/login" className="btn-primary text-sm py-2 px-4">
                دخول الزبون
              </Link>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-xl hover:bg-secondary transition-colors"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div className="md:hidden pb-4 space-y-1 animate-fade-in-up">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={`block py-3 px-4 rounded-xl text-sm font-semibold transition-colors ${
                  location.pathname === link.path
                    ? "bg-primary/10 text-primary"
                    : "text-foreground/70 hover:bg-secondary"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {isAuthenticated ? (
              <>
                <Link
                  to="/cart"
                  onClick={() => setIsOpen(false)}
                  className="block py-3 px-4 rounded-xl text-sm font-semibold text-foreground/70 hover:bg-secondary"
                >
                  سلة المشتريات
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setIsOpen(false);
                  }}
                  className="w-full block py-3 px-4 rounded-xl text-sm font-semibold text-foreground/70 hover:bg-secondary text-right"
                >
                  تسجيل الخروج ({user?.name})
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="block py-3 px-4 rounded-xl text-sm font-semibold bg-primary text-primary-foreground text-center mt-2"
              >
                دخول الزبون
              </Link>
            )}

          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
