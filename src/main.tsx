import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { FournisseurLangue } from './i18n/contexte';
import './styles/tokens.css';
import './styles/global.css';

const container = document.getElementById('root');
if (!container) throw new Error('Racine #root introuvable');

createRoot(container).render(
  <StrictMode>
    <FournisseurLangue page="telechargement">
      <App />
    </FournisseurLangue>
  </StrictMode>,
);
