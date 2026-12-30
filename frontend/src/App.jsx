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
import MyRecipesPage from './pages/MyRecipesPage';
import RecipeEditorPage from './pages/RecipeEditorPage';
import FavoritesPage from './pages/FavoritesPage';
import ShoppingListPage from './pages/ShoppingListPage';

function App() {

  return (
    <div className="flex min-h-screen flex-col bg-cream">

      <Navbar />

      <main className="flex-1">

<Routes>

  <Route path="/" element={<HomePage />} />

  <Route
    path="/recipes"
    element={<RecipesPage />}
  />

  <Route
    path="/recipes/new"
    element={
      <ProtectedRoute>
        <RecipeEditorPage mode="create" />
      </ProtectedRoute>
    }
  />

  <Route
    path="/recipes/:id/edit"
    element={
      <ProtectedRoute>
        <RecipeEditorPage mode="edit" />
      </ProtectedRoute>
    }
  />

<Route
  path="/shopping-list"
  element={
    <ProtectedRoute>
      <ShoppingListPage />
    </ProtectedRoute>
  }
/>

  <Route
    path="/recipes/:id"
    element={<RecipeDetailsPage />}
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
  <Route
    path="/favorites"
    element={
      <ProtectedRoute>
        <FavoritesPage />
      </ProtectedRoute>
    }
  />
  <Route
    path="/my-recipes"
    element={
      <ProtectedRoute>
        <MyRecipesPage />
      </ProtectedRoute>
    }
  />

  <Route path="*" element={<NotFoundPage />} />

</Routes>

      </main>

      <Footer />

    </div>
  )
}

export default App