import { Routes, Route } from 'react-router-dom'

import Navbar from './components/Navbar'
import Footer from './components/Footer'

import HomePage from './pages/HomePage'
import RecipesPage from './pages/RecipesPage'
import RecipeDetailsPage from './pages/RecipeDetailsPage'
import NotFoundPage from './pages/NotFoundPage'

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

        </Routes>

      </main>

      <Footer />

    </div>
  )
}

export default App