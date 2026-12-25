import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/lexend';
import '@fontsource-variable/gabarito';
import './styles/base.css';
import { dropPublicDirectory } from './seo/home';
import { App } from './App';
import './styles/app.css';

dropPublicDirectory();
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Cache the static learning app after its first online visit. Never cache cloud API traffic.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => { /* Storage restrictions leave normal online use intact. */ });
}
