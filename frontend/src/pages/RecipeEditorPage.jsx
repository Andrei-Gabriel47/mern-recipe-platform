import { useEffect, useState } from 'react';

import {
  Link,
  useNavigate,
  useParams
} from 'react-router-dom';

import {
  ArrowLeft,
  ChefHat,
  Pencil,
  LoaderCircle,
  AlertCircle
} from 'lucide-react';

import RecipeForm from '../components/RecipeForm';
import useAuth from '../hooks/useAuth';

import {
  getRecipeById,
  createRecipe,
  updateRecipe
} from '../services/recipeApi';

function EditorLayout({ title, description, editing, children }) {
  const Icon = editing ? Pencil : ChefHat;

  return (
    <div className="page-container py-10 lg:py-14">

      <div className="mx-auto max-w-4xl">

        <Link
          to="/my-recipes"
          className="mb-6 inline-flex items-center gap-2
                     text-sm font-semibold text-muted
                     hover:text-brand"
        >
          <ArrowLeft size={18} />
          Înapoi la rețetele mele
        </Link>

        <div className="mb-8 flex items-center gap-4">

          <div className="grid h-16 w-16 shrink-0
                          place-items-center rounded-2xl
                          bg-brand-light text-brand">
            <Icon size={30} />
          </div>

          <div>
            <h1 className="font-display text-3xl
                           font-semibold text-ink sm:text-4xl">
              {title}
            </h1>

            <p className="mt-2 text-sm text-muted">
              {description}
            </p>
          </div>

        </div>

        {children}

      </div>
    </div>
  );
}

// Pagina pentru crearea unei rețete.
function CreateRecipePage() {
  const navigate = useNavigate();

  async function handleCreate(data, imageSelection) {

  await createRecipe(data, imageSelection);

  navigate('/my-recipes', {
    replace: true,
    state: {
      message: 'Rețeta a fost publicată cu succes!'
    }
  });
}
  return (
    <EditorLayout
      title="Creează o rețetă"
      description="Împărtășește creația ta cu comunitatea RecipeHub."
    >
      <RecipeForm
        onSubmit={handleCreate}
        submitLabel="Publică rețeta"
      />
    </EditorLayout>
  );
}

// Pagina pentru editarea unei rețete existente.
function EditRecipePage({ id }) {
  const navigate = useNavigate();

  const { user } = useAuth();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    getRecipeById(id, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) {
          return;
        }

        setRecipe(data.recipe);
        setLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted) {
          return;
        }

        setError(
          err.response?.data?.message ||
          'Rețeta nu a putut fi încărcată.'
        );

        setLoading(false);
      });

    return () => controller.abort();
  }, [id]);

  async function handleUpdate(data, imageSelection) {

  await updateRecipe(id, data, imageSelection);

  navigate('/my-recipes', {
    replace: true,
    state: {
      message: 'Rețeta a fost actualizată cu succes!'
    }
  });
}

  const authorId =
    typeof recipe?.author === 'object'
      ? recipe?.author?._id
      : recipe?.author;

  const forbidden =
    authorId && String(authorId) !== String(user._id);

  return (
    <EditorLayout
      title="Editează rețeta"
      description="Actualizează ingredientele, pașii sau informațiile rețetei."
      editing
    >

      {loading ? (
        <div className="content-panel flex flex-col
                        items-center justify-center gap-3 py-20">

          <LoaderCircle
            size={32}
            className="animate-spin text-brand"
          />

          <p className="text-muted">
            Se încarcă rețeta...
          </p>

        </div>
      ) : error || forbidden || !recipe ? (
        <div
          role="alert"
          className="content-panel flex flex-col
                     items-center gap-4 p-10 text-center"
        >

          <AlertCircle size={36} className="text-red-500" />

          <h2 className="font-display text-2xl text-ink">
            Rețeta nu poate fi editată
          </h2>

          <p className="text-muted">
            {error ||
              (forbidden
                ? 'Doar autorul poate edita această rețetă.'
                : 'Rețeta nu a fost găsită.')}
          </p>

          <Link to="/my-recipes" className="btn-secondary">
            Înapoi la rețetele mele
          </Link>

        </div>
      ) : (
        <RecipeForm
          initialRecipe={recipe}
          onSubmit={handleUpdate}
          submitLabel="Salvează modificările"
        />
      )}

    </EditorLayout>
  );
}

// Selectează formularul potrivit în funcție de rută.
function RecipeEditorPage({ mode = 'create' }) {
  const { id } = useParams();

  if (mode === 'edit') {
    return <EditRecipePage key={id} id={id} />;
  }

  return <CreateRecipePage />;
}

export default RecipeEditorPage;