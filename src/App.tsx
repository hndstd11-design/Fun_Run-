import PesertaApp from './PesertaApp';
import PanitiaApp from './PanitiaApp';

function isPanitiaQuery(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    return (params.get('page') || '').toLowerCase() === 'panitia';
  } catch {
    return false;
  }
}

export default function App() {
  return isPanitiaQuery() ? <PanitiaApp /> : <PesertaApp />;
}
