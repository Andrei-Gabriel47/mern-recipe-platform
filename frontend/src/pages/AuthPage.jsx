import { useState } from 'react';

import {
  Link,
  Navigate,
  useLocation
} from 'react-router-dom';

import {
  ChefHat,
  Mail,
  LockKeyhole,
  UserRound,
  Eye,
  EyeOff,
  ArrowRight,
  Heart,
  BookOpen,
  Utensils,
  AlertCircle,
  LoaderCircle
} from 'lucide-react';

import useAuth from '../hooks/useAuth';

function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register';

  const {
    login,
    register,
    loading,
    isAuthenticated
  } = useAuth();

  const location = useLocation();

  const requestedPath = location.state?.from;

  const destination =
    typeof requestedPath === 'string' &&
    requestedPath.startsWith('/') &&
    !requestedPath.startsWith('//')
      ? requestedPath
      : '/account';

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));

    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError('');

    if (isRegister && form.name.trim().length < 2) {
      setError('Numele trebuie să aibă minimum 2 caractere.');
      return;
    }

    if (isRegister && form.password.length < 8) {
      setError('Parola trebuie să aibă minimum 8 caractere.');
      return;
    }

    if (new TextEncoder().encode(form.password).length > 72) {
      setError('Parola este prea lungă.');
      return;
    }

    if (
      isRegister &&
      form.password !== form.confirmPassword
    ) {
      setError('Parolele introduse nu coincid.');
      return;
    }

    setSubmitting(true);

    try {
      if (isRegister) {
        await register({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password
        });
      } else {
        await login({
          email: form.email.trim(),
          password: form.password
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Nu ne-am putut conecta la server. Încearcă din nou.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoaderCircle
          className="animate-spin text-brand"
          size={36}
        />
        <span className="sr-only">
          Se verifică sesiunea...
        </span>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={destination} replace />;
  }

  return (
    <div className="page-container py-10 lg:py-16">

      <div className="mx-auto grid max-w-6xl overflow-hidden
                      rounded-4xl border border-line
                      bg-surface shadow-card lg:grid-cols-2">

        {/* Panoul vizual */}
        <div className="relative flex min-h-75 flex-col
                        justify-between overflow-hidden
                        bg-[#263d33] p-8 text-white
                        sm:p-12 lg:min-h-162.5">

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24
                       -top-24 h-80 w-80 rounded-full
                       bg-[#69866a]/20"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute
                       -bottom-28 -left-20 h-80 w-80
                       rounded-full bg-brand/20"
          />

          <div className="relative z-10">

            <Link
              to="/"
              className="inline-flex items-center gap-3"
            >
              <span className="grid h-12 w-12 place-items-center
                               rounded-2xl bg-white/10">
                <ChefHat size={27} />
              </span>

              <span className="font-display text-2xl font-bold">
                RecipeHub
              </span>
            </Link>

            <div className="mt-10 lg:mt-16">

              <p className="mb-4 text-xs font-semibold
                            uppercase tracking-[0.2em]
                            text-[#e9ba8b]">
                Comunitatea ta culinară
              </p>

              <h1 className="font-display text-4xl
                             leading-tight sm:text-5xl">
                Bucuria de a găti
                <span className="block text-[#e9ba8b]">
                  începe aici.
                </span>
              </h1>

              <p className="mt-5 max-w-sm leading-relaxed
                            text-white/75">
                Descoperă rețete delicioase, împărtășește
                propriile creații și construiește-ți
                colecția personală de inspirație culinară.
              </p>

            </div>
          </div>

          {/* Beneficii */}
          <div className="relative z-10 mt-10 space-y-4">

            <div className="flex items-center gap-3 text-white/90">
              <Heart size={20} className="text-[#e9ba8b]" />
              Salvează rețetele preferate
            </div>

            <div className="flex items-center gap-3 text-white/90">
              <BookOpen size={20} className="text-[#e9ba8b]" />
              Creează propria carte de rețete
            </div>

            <div className="flex items-center gap-3 text-white/90">
              <Utensils size={20} className="text-[#e9ba8b]" />
              Descoperă idei noi de gătit
            </div>

          </div>
        </div>

        {/* Formular */}
        <div className="flex items-center justify-center
                        p-6 sm:p-10 lg:p-14">

          <div className="w-full max-w-md">

            <p className="section-label">
              {isRegister ? 'Cont nou' : 'Contul tău'}
            </p>

            <h2 className="mt-2 font-display text-4xl
                           font-semibold text-ink">
              {isRegister
                ? 'Creează un cont'
                : 'Bine ai revenit!'}
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-muted">
              {isRegister
                ? 'Alătură-te comunității RecipeHub.'
                : 'Autentifică-te pentru a continua.'}
            </p>

            {error && (
              <div
                role="alert"
                className="mt-6 flex items-start gap-3
                           rounded-xl border border-red-200
                           bg-red-50 p-4 text-sm text-red-700"
              >
                <AlertCircle size={20} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="mt-8 space-y-5"
            >

              {isRegister && (
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm
                               font-semibold text-ink"
                  >
                    Numele tău
                  </label>

                  <div className="relative">
                    <UserRound
                      size={19}
                      className="pointer-events-none absolute
                                 left-4 top-1/2 -translate-y-1/2
                                 text-muted"
                    />

                    <input
                      id="name"
                      name="name"
                      type="text"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Nume și prenume"
                      autoComplete="name"
                      minLength={2}
                      maxLength={80}
                      required
                      className="form-input w-full"
                      style={{ paddingLeft: '2.9rem' }}
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm
                             font-semibold text-ink"
                >
                  Adresa de email
                </label>

                <div className="relative">
                  <Mail
                    size={19}
                    className="pointer-events-none absolute
                               left-4 top-1/2 -translate-y-1/2
                               text-muted"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="nume@example.com"
                    autoComplete="email"
                    required
                    className="form-input w-full"
                    style={{ paddingLeft: '2.9rem' }}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm
                             font-semibold text-ink"
                >
                  Parola
                </label>

                <div className="relative">

                  <LockKeyhole
                    size={19}
                    className="pointer-events-none absolute
                               left-4 top-1/2 -translate-y-1/2
                               text-muted"
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={handleChange}
                    placeholder={
                      isRegister
                        ? 'Minimum 8 caractere'
                        : 'Introdu parola'
                    }
                    autoComplete={
                      isRegister
                        ? 'new-password'
                        : 'current-password'
                    }
                    minLength={isRegister ? 8 : undefined}
                    required
                    className="form-input w-full"
                    style={{
                      paddingLeft: '2.9rem',
                      paddingRight: '3rem'
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword
                        ? 'Ascunde parola'
                        : 'Afișează parola'
                    }
                    className="absolute right-4 top-1/2
                               -translate-y-1/2 text-muted
                               hover:text-brand"
                  >
                    {showPassword
                      ? <EyeOff size={20} />
                      : <Eye size={20} />}
                  </button>

                </div>
              </div>

              {isRegister && (
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm
                               font-semibold text-ink"
                  >
                    Confirmă parola
                  </label>

                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Introdu din nou parola"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    className="form-input w-full"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary flex w-full
                           items-center justify-center
                           gap-2 disabled:cursor-not-allowed
                           disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <LoaderCircle
                      size={20}
                      className="animate-spin"
                    />
                    Se procesează...
                  </>
                ) : (
                  <>
                    {isRegister
                      ? 'Creează contul'
                      : 'Autentificare'}

                    <ArrowRight size={19} />
                  </>
                )}
              </button>

            </form>

            <div className="mt-7 border-t border-line pt-6
                            text-center text-sm text-muted">

              {isRegister
                ? 'Ai deja un cont? '
                : 'Nu ai încă un cont? '}

              <Link
                to={isRegister ? '/login' : '/register'}
                state={location.state}
                className="font-bold text-brand hover:underline"
              >
                {isRegister
                  ? 'Autentifică-te'
                  : 'Înregistrează-te'}
              </Link>

            </div>

          </div>
        </div>

      </div>
    </div>
  );
}

export default AuthPage;