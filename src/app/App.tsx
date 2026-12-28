import { RouterProvider } from 'react-router-dom';
import { AppProviders } from '@app/bootstrap/AppProviders';
import { appRouter } from '@app/navigation/router';

export function App() {
  return (
    <AppProviders>
      <RouterProvider router={appRouter} />
    </AppProviders>
  );
}
