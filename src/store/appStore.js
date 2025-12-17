import { create } from 'zustand';

export const useAppStore = create((set) => ({
  darkMode: localStorage.getItem('darkMode') === 'true',
  toggleDarkMode: () => {
    const newMode = !useAppStore.getState().darkMode;
    localStorage.setItem('darkMode', newMode.toString());
    document.documentElement.classList.toggle('dark', newMode);
    set({ darkMode: newMode });
  },
  initDarkMode: () => {
    const isDark = localStorage.getItem('darkMode') === 'true';
    document.documentElement.classList.toggle('dark', isDark);
    set({ darkMode: isDark });
  },
}));

