import { useState, useEffect } from 'react';

const useColorMode = () => {
  const [colorMode, setColorMode] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    // Check localStorage for saved preference
    const savedMode = localStorage.getItem('darkMode');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedMode === 'true' || (!savedMode && prefersDark)) {
      setColorMode('dark');
      document.documentElement.classList.add('dark');
    } else {
      setColorMode('light');
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const updateColorMode = (mode: 'light' | 'dark') => {
    setColorMode(mode);
    if (mode === 'dark') {
      document.documentElement.classList.add('dark');
      localStorage.setItem('darkMode', 'true');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('darkMode', 'false');
    }
  };

  return [colorMode, updateColorMode] as const;
};

export default useColorMode;
