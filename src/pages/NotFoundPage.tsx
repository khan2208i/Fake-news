import { useApp } from '../context/AppContext';

export function NotFoundPage() {
  const { navigate } = useApp();
  return (
    <div className="py-24 max-w-lg mx-auto text-center space-y-5">
      <p className="font-mono text-xs text-red-600 dark:text-red-400">404</p>
      <h1 className="font-display text-4xl font-bold text-neutral-950 dark:text-white">
        Page Not Found
      </h1>
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        The dossier or page you requested does not exist in this workspace.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="px-5 py-2.5 text-sm font-semibold bg-red-600 text-white rounded-md hover:bg-red-700"
        >
          Return Home
        </button>
        <button
          type="button"
          onClick={() => navigate('dashboard')}
          className="px-5 py-2.5 text-sm font-medium border border-neutral-300 dark:border-neutral-700 rounded-md"
        >
          Open Dashboard
        </button>
      </div>
    </div>
  );
}
