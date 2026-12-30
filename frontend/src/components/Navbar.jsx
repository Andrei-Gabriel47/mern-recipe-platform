import { useState } from 'react';

import {
  Link,
  NavLink,
  useNavigate
} from 'react-router-dom';

import {
  ChefHat,
  Menu,
  X,
  UserRound,
  LogOut,
  Heart
} from 'lucide-react';

import useAuth from '../hooks/useAuth';
import useFavorites from '../hooks/useFavorites';
import ThemeToggle from './ThemeToggle';

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const {
    user,
    loading,
    isAuthenticated,
    logout
  } = useAuth();

  const {
  totalFavorites,
  loading: favoritesLoading,
  loadError: favoritesLoadError
} = useFavorites();

  const navigate = useNavigate();

  function closeMenu() {
    setMenuOpen(false);
  }

  function handleLogout() {
    logout();
    closeMenu();

    navigate('/', { replace: true });
  }

  function navClass({ isActive }) {
    return `rounded-xl px-4 py-2 text-sm font-semibold
            transition-colors ${
              isActive
                ? 'bg-brand-light text-brand'
                : 'text-muted hover:bg-cream hover:text-brand'
            }`;
  }

  return (
    <header className="sticky top-0 z-50 border-b
                       border-line bg-surface/95
                       backdrop-blur-md">

      <div className="page-container">

        <div className="flex h-20 items-center
                        justify-between gap-5">

          {/* Logo */}
          <Link
            to="/"
            onClick={closeMenu}
            className="flex shrink-0 items-center gap-3"
          >

            <div className="grid h-11 w-11
                            place-items-center rounded-2xl
                            bg-brand text-white">

              <ChefHat size={26} />

            </div>

            <span className="font-display text-2xl
                             font-bold text-ink">

              Recipe<span className="text-brand">Hub</span>

            </span>

          </Link>

          {/* Navigare Desktop */}
          <nav
            aria-label="Navigare principală"
            className="hidden items-center gap-2 lg:flex"
          >

            <NavLink to="/" end className={navClass}>
              Acasă
            </NavLink>

            <NavLink to="/recipes" className={navClass}>
              Explorează rețete
            </NavLink>

            {isAuthenticated && (
  <NavLink to="/my-recipes" className={navClass}>
    Rețetele mele
  </NavLink>
  
)}

{isAuthenticated && (

  <NavLink
    to="/favorites"
    className={navClass}
  >

    <span className="flex items-center gap-2">

      <Heart size={18} />

      Favorite

      {!favoritesLoading &&
        !favoritesLoadError &&
        totalFavorites > 0 && (

          <span className="grid min-h-5 min-w-5
                           place-items-center rounded-full
                           bg-brand px-1.5 text-xs
                           font-bold text-white">

            {totalFavorites}

          </span>

        )}

    </span>

  </NavLink>

)}
          </nav>

          {/* Cont Desktop */}
          <div className="hidden items-center gap-3 lg:flex">

            {!loading && (
              isAuthenticated ? (
                <>
                  <Link
                    to="/account"
                    className="flex items-center gap-2
                               rounded-xl bg-brand-light
                               px-4 py-3 text-sm
                               font-semibold text-brand
                               hover:opacity-80"
                  >

                    <UserRound size={18} />

                    {user.name.split(' ')[0]}

                  </Link>

                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2
                               rounded-xl px-3 py-2
                               text-sm font-medium
                               text-muted transition
                               hover:text-brand"
                  >

                    <LogOut size={18} />
                    Ieșire

                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="btn-secondary text-sm"
                  >
                    Autentificare
                  </Link>

                  <Link
                    to="/register"
                    className="btn-primary text-sm"
                  >
                    Creează cont
                  </Link>
                </>
              )
            )}

          </div>
<ThemeToggle />
          {/* Buton meniu mobil */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={
              menuOpen ? 'Închide meniul' : 'Deschide meniul'
            }
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="grid h-11 w-11 place-items-center
                       rounded-xl border border-line
                       text-ink lg:hidden"
          >

            {menuOpen ? <X size={25} /> : <Menu size={25} />}

          </button>

        </div>

        {/* Navigare mobilă */}
        {menuOpen && (
          <nav
            id="mobile-menu"
            aria-label="Navigare mobilă"
            className="flex flex-col gap-2 border-t
                       border-line py-4 lg:hidden"
          >

            <NavLink
              to="/"
              end
              onClick={closeMenu}
              className={navClass}
            >
              Acasă
            </NavLink>

            <NavLink
              to="/recipes"
              onClick={closeMenu}
              className={navClass}
            >
              Explorează rețete
            </NavLink>

            <div className="my-2 border-t border-line" />

            {!loading && (
              isAuthenticated ? (
                <>
                  <NavLink
                    to="/account"
                    onClick={closeMenu}
                    className={navClass}
                  >
                    <span className="flex items-center gap-2">
                      <UserRound size={18} />
                      Contul meu
                    </span>
                  </NavLink>
                  <NavLink
                    to="/my-recipes"
                    onClick={closeMenu}
                    className={navClass}
                  >
                    Rețetele mele
                  </NavLink>
                  <NavLink
  to="/favorites"
  onClick={closeMenu}
  className={navClass}
>

  <span className="flex items-center gap-2">

    <Heart size={18} />

    Rețetele favorite

    {!favoritesLoading &&
      !favoritesLoadError &&
      totalFavorites > 0 && (

        <span className="rounded-full bg-brand
                         px-2 py-0.5 text-xs
                         font-bold text-white">

          {totalFavorites}

        </span>

      )}

  </span>

</NavLink>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2
                               rounded-xl px-4 py-3
                               text-left text-sm font-semibold
                               text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={18} />
                    Deconectare
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="btn-secondary text-center"
                  >
                    Autentificare
                  </Link>

                  <Link
                    to="/register"
                    onClick={closeMenu}
                    className="btn-primary text-center"
                  >
                    Creează cont
                  </Link>
                </>
              )
            )}

          </nav>
        )}

      </div>
    </header>
  );
}

export default Navbar;