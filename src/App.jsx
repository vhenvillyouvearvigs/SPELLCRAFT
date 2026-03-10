import { SpellProvider } from './context/SpellContext';
import Header from './components/Header';
import SpellStage from './components/SpellStage';
import UnlockNotification from './components/UnlockNotification';
import Spellbook from './components/Spellbook';
import './App.css';

export default function App() {
  return (
    <SpellProvider>
      <div className="app">
        <Header />
        <SpellStage />
        <Spellbook />
        <UnlockNotification />
      </div>
    </SpellProvider>
  );
}
