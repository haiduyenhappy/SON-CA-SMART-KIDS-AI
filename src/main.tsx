import { createRoot } from 'react-dom/client';

// Bundled local WOFF2 fonts (Vietnamese + Latin subsets) so Vietnamese diacritics never fall back or break offline
import '@fontsource/baloo-2/vietnamese-600.css';
import '@fontsource/baloo-2/vietnamese-700.css';
import '@fontsource/baloo-2/vietnamese-800.css';
import '@fontsource/baloo-2/latin-600.css';
import '@fontsource/baloo-2/latin-700.css';
import '@fontsource/baloo-2/latin-800.css';

import '@fontsource/nunito/vietnamese-500.css';
import '@fontsource/nunito/vietnamese-600.css';
import '@fontsource/nunito/vietnamese-700.css';
import '@fontsource/nunito/vietnamese-800.css';
import '@fontsource/nunito/latin-500.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-800.css';

import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);
