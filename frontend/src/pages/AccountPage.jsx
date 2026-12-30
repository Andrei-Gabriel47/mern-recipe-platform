
import { Link, useNavigate } from 'react-router-dom';

import useFavorites from '../hooks/useFavorites';

import {
  UserRound,
  Mail,
  CalendarDays,
  ShieldCheck,
  LogOut,
  ArrowRight,
  ChefHat,
  BookOpen,
  Plus,
  Heart,
  ShoppingBasket
} from 'lucide-react';

import useAuth from '../hooks/useAuth';

function AccountPage() {

  const { user, logout } = useAuth();

  const navigate = useNavigate();

  const {
    totalFavorites,
    loading: favoritesLoading,
    loadError: favoritesLoadError
  } = useFavorites();

  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const joinedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('ro-RO', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : 'Indisponibilă';

  function handleLogout() {
    logout();
    navigate('/', { replace: true });
  }

  return (
    <div className="page-container py-10 lg:py-16">

      <div className="mx-auto max-w-5xl">

        {/* Antet */}
        <div className="relative overflow-hidden
                        rounded-4xl bg-[#263d33]
                        p-8 text-white lg:p-12">

          <ChefHat
            aria-hidden="true"
            size={230}
            strokeWidth={0.7}
            className="pointer-events-none absolute
                       -right-6 -top-8 hidden
                       rotate-12 text-white/5 sm:block"
          />

          <div className="relative flex flex-col gap-5
                          sm:flex-row sm:items-center">

            <div className="grid h-24 w-24 shrink-0
                            place-items-center rounded-full
                            border-4 border-white/15
                            bg-[#e9ba8b] text-3xl
                            font-bold text-[#263d33]">
              {initials}
            </div>

            <div>
              <p className="text-xs font-semibold
                            uppercase tracking-[0.2em]
                            text-[#e9ba8b]">
                Contul meu
              </p>

              <h1 className="mt-2 font-display
                             text-3xl sm:text-5xl">
                Salut, {user.name}!
              </h1>

              <p className="mt-3 text-white/70">
                Bucură-te de experiența ta culinară
                pe RecipeHub.
              </p>
            </div>

          </div>
        </div>

        {/* Informații personale */}
        <div className="mt-8 grid gap-6 lg:grid-cols-3">

          <div className="content-panel p-6 lg:col-span-2
                          lg:p-8">

            <div className="mb-7 flex items-center gap-3">

              <div className="grid h-12 w-12 place-items-center
                              rounded-xl bg-brand-light
                              text-brand">
                <UserRound size={23} />
              </div>

              <h2 className="font-display text-2xl
                             font-semibold text-ink">
                Informații personale
              </h2>

            </div>

            <div className="space-y-5">

              <div className="flex items-center gap-4
                              rounded-2xl bg-cream p-4">

                <UserRound
                  size={21}
                  className="shrink-0 text-brand"
                />

                <div className="min-w-0">
                  <p className="text-xs text-muted">
                    Nume
                  </p>

                  <p className="wrap-break-word font-semibold text-ink">
                    {user.name}
                  </p>
                </div>

              </div>

              <div className="flex items-center gap-4
                              rounded-2xl bg-cream p-4">

                <Mail
                  size={21}
                  className="shrink-0 text-brand"
                />

                <div className="min-w-0">
                  <p className="text-xs text-muted">
                    Adresa de email
                  </p>

                  <p className="break-all font-semibold text-ink">
                    {user.email}
                  </p>
                </div>

              </div>

              <div className="flex items-center gap-4
                              rounded-2xl bg-cream p-4">

                <CalendarDays
                  size={21}
                  className="shrink-0 text-brand"
                />

                <div>
                  <p className="text-xs text-muted">
                    Membru din
                  </p>

                  <p className="font-semibold text-ink">
                    {joinedDate}
                  </p>
                </div>

              </div>

            </div>
          </div>

          {/* Sesiunea curentă */}
          <aside className="content-panel p-6 lg:p-8">

            <div className="mb-5 grid h-14 w-14
                            place-items-center rounded-2xl
                            bg-[#e8f0e5] text-[#42684a]">

              <ShieldCheck size={28} />

            </div>

            <h2 className="font-display text-2xl
                           font-semibold text-ink">
              Sesiunea ta
            </h2>

            <div className="mt-4 flex items-center gap-2
                            text-sm font-medium text-[#42684a]">

              <span className="h-2.5 w-2.5 rounded-full
                               bg-green-500" />

              Autentificat

            </div>

            <p className="mt-4 text-sm leading-relaxed
                          text-muted">
              Ești conectat la contul tău RecipeHub.
              Poți încheia sesiunea oricând.
            </p>

            <button
              onClick={handleLogout}
              className="mt-7 flex w-full items-center
                         justify-center gap-2 rounded-xl
                         border border-red-200 px-4 py-3
                         font-semibold text-red-600
                         transition hover:bg-red-50"
            >
              <LogOut size={18} />
              Deconectare
            </button>

          </aside>

        </div>

        {/* Gestionare rețete personale */}
        <div className="content-panel mt-8 p-6 sm:p-8">

          <div className="flex flex-col gap-5
                          sm:flex-row sm:items-center
                          sm:justify-between">

            <div className="flex items-center gap-4">

              <div className="grid h-14 w-14 shrink-0
                              place-items-center rounded-2xl
                              bg-brand-light text-brand">
                <BookOpen size={27} />
              </div>

              <div>
                <h2 className="font-display text-2xl
                               font-semibold text-ink">
                  Rețetele mele
                </h2>

                <p className="mt-1 text-sm text-muted">
                  Gestionează propriile creații culinare.
                </p>
              </div>

            </div>

            <div className="flex flex-wrap gap-3">

              <Link
                to="/my-recipes"
                className="btn-secondary"
              >
                Vezi rețetele
              </Link>

              <Link
                to="/recipes/new"
                className="btn-primary inline-flex items-center gap-2"
              >
                <Plus size={19} />
                Rețetă nouă
              </Link>

            </div>

          </div>

        </div>

        {/* Rețetele favorite */}
        <div className="content-panel mt-8 p-6 sm:p-8">

          <div className="flex flex-col gap-5
                          sm:flex-row sm:items-center
                          sm:justify-between">

            <div className="flex items-center gap-4">

              <div className="grid h-14 w-14 shrink-0
                              place-items-center rounded-2xl
                              bg-brand-light text-brand">

                <Heart size={27} />

              </div>

              <div>

                <h2 className="font-display text-2xl
                               font-semibold text-ink">
                  Rețetele favorite
                </h2>

                <p className="mt-1 text-sm text-muted">

                  {favoritesLoading
                    ? 'Se încarcă favoritele...'
                    : favoritesLoadError
                      ? 'Favoritele nu sunt disponibile momentan.'
                      : totalFavorites === 1
                        ? 'Ai o rețetă salvată în colecția ta.'
                        : `Ai ${totalFavorites} rețete salvate în colecția ta.`}

                </p>

              </div>

            </div>

            <Link
              to="/favorites"
              className="btn-primary inline-flex items-center
                         justify-center gap-2"
            >

              <Heart size={19} />

              Vezi favoritele

            </Link>

          </div>

        </div>
{/* Lista de cumpărături */}
<div className="content-panel mt-8 p-6 sm:p-8">

  <div className="flex flex-col gap-5
                  sm:flex-row sm:items-center
                  sm:justify-between">

    <div className="flex items-center gap-4">

      <div className="grid h-14 w-14 shrink-0
                      place-items-center rounded-2xl
                      bg-brand-light text-brand">

        <ShoppingBasket size={27} />

      </div>

      <div>

        <h2 className="font-display text-2xl
                       font-semibold text-ink">
          Lista de cumpărături
        </h2>

        <p className="mt-1 text-sm text-muted">
          Generează o listă de ingrediente
          pentru rețetele alese.
        </p>

      </div>

    </div>

    <Link
      to="/shopping-list"
      className="btn-primary inline-flex
                 items-center justify-center gap-2"
    >

      <ShoppingBasket size={19} />

      Planifică cumpărăturile

    </Link>

  </div>

</div>
        {/* Explorare rețete */}
        <div className="mt-8 flex flex-col gap-5
                        rounded-3xl border border-line
                        bg-brand-light p-7 sm:flex-row
                        sm:items-center sm:justify-between">

          <div>
            <h2 className="font-display text-2xl
                           font-semibold text-ink">
              Ce gătim astăzi?
            </h2>

            <p className="mt-2 text-sm text-muted">
              Descoperă următoarea ta rețetă preferată.
            </p>
          </div>

          <Link
            to="/recipes"
            className="btn-primary inline-flex
                       items-center justify-center gap-2"
          >
            Explorează rețete
            <ArrowRight size={18} />
          </Link>

        </div>

      </div>
    </div>
  );
}

export default AccountPage;
