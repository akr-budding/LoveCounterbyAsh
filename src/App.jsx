import { useCallback, useState } from 'react';
import PasswordScreen from './components/PasswordScreen.jsx';
import Dashboard from './components/Dashboard.jsx';
import { ToastProvider } from './components/Toast.jsx';
import { useTheme } from './hooks/useTheme.js';
import { forgetUnlock, isUnlocked, rememberUnlock } from './utils/session.js';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [unlocked, setUnlocked] = useState(isUnlocked);

  const handleUnlock = useCallback(() => {
    rememberUnlock();
    setUnlocked(true);
  }, []);

  const handleLock = useCallback(() => {
    forgetUnlock();
    setUnlocked(false);
  }, []);

  return (
    <ToastProvider>
      {unlocked ? (
        <Dashboard theme={theme} onToggleTheme={toggleTheme} onLock={handleLock} />
      ) : (
        <PasswordScreen onUnlock={handleUnlock} />
      )}
    </ToastProvider>
  );
}
