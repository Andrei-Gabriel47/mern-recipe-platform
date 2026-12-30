import { useEffect, useState } from 'react';

import { Moon, Sun } from 'lucide-react';

const STORAGE_KEY = 'recipehub_theme';

function getInitialTheme() {

  const savedTheme = localStorage.getItem(STORAGE_KEY);

  if (savedTheme === 'light' || savedTheme === 'dark') {
    return savedTheme;
  }

  return 'light';
}

function ThemeToggle() {

  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {

    document.documentElement.dataset.theme = theme;

    localStorage.setItem(STORAGE_KEY, theme);

  }, [theme]);

  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={() =>
        setTheme((previous) =>
          previous === 'light' ? 'dark' : 'light'
        )
      }
      aria-label={
        isDark
          ? 'Activează tema luminoasă'
          : 'Activează tema întunecată'
      }
      title={
        isDark
          ? 'Mod luminos'
          : 'Mod întunecat'
      }
      aria-pressed={isDark}
      className="grid h-11 w-11 shrink-0
                 place-items-center rounded-xl
                 border border-line bg-surface
                 text-ink transition
                 hover:bg-brand-light hover:text-brand"
    >

      {isDark
        ? <Sun size={21} />
        : <Moon size={21} />}

    </button>
  );
}

export default ThemeToggle;