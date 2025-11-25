import { useRoutes } from 'react-router';
import { appRoutes } from '@/routes/app_routes';

const App = () => {
  return useRoutes(appRoutes);
};

export default App;