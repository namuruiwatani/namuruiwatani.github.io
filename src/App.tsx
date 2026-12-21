import { useEffect, useState } from 'react';
import { parseAppUrl, buildAppPath, type ResolvedView } from './utils/routing';
import type { RouteId } from './data/universeData';
export default function App() {
  const [route,setRoute] = useState<ResolvedView>(() => parseAppUrl(window.location.pathname).view);
  useEffect(() => { const onPop = () => setRoute(parseAppUrl(window.location.pathname).view); window.addEventListener('popstate',onPop); return () => window.removeEventListener('popstate',onPop); },[]);
  const navigate = (next: RouteId) => { window.history.pushState({},'',buildAppPath(next)); setRoute(next); window.scrollTo(0,0); };
  return <main><nav>{(['home','works','about','contact'] as const).map(item => <button key={item} onClick={() => navigate(item)}>{item}</button>)}</nav><h1>{route}</h1></main>;
}
