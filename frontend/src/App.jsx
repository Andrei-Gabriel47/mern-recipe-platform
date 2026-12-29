import { Routes, Route } from 'react-router-dom'

import Navbar from './components/Navbar'
import Footer from './components/Footer'

import HomePage from './pages/HomePage'
import RecipesPage from './pages/RecipesPage'
import RecipeDetailsPage from './pages/RecipeDetailsPage'
import NotFoundPage from './pages/NotFoundPage'
import AuthPage from './pages/AuthPage';
import AccountPage from './pages/AccountPage';
import ProtectedRoute from './components/ProtectedRoute';

function App() {

  return (
    <div className="flex min-h-screen flex-col bg-cream">

      <Navbar />

      <main className="flex-1">

        <Routes>

          <Route
            path="/"
            element={<HomePage />}
          />

          <Route
            path="/recipes"
            element={<RecipesPage />}
          />

          <Route
            path="/recipes/:id"
            element={<RecipeDetailsPage />}
          />

          <Route
            path="*"
            element={<NotFoundPage />}
          />

          <Route
            path="/login"
            element={<AuthPage key="login" mode="login" />}
          />

          <Route
            path="/register"
            element={<AuthPage key="register" mode="register" />}
          />

          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <AccountPage />
              </ProtectedRoute>
            }
          />
        </Routes>

      </main>

      <Footer />

    </div>
  )
}

export default App