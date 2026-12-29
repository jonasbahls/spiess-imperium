import { render } from 'preact';
import './style.css';
import { App } from './ui/App.tsx';

for (const t of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(t, e => { if (!(e.target as Element).closest?.('textarea')) e.preventDefault(); }, { passive: false });
render(<App />, document.getElementById('app')!);
