import PesertaApp from './PesertaApp';
import PanitiaApp from './PanitiaApp';
import UmumApp from './UmumApp';

function getPageQuery(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    return (params.get('page') || '').toLowerCase();
  } catch {
    return '';
  }
}

export default function App() {
  const page = getPageQuery();
  if (page === 'panitia') return <PanitiaApp />;
  if (page === 'umum') return <UmumApp />;
  return <PesertaApp />;
}
