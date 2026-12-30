import React from 'react';

// follow the light or dark setting of the device
const query = window.matchMedia('(prefers-color-scheme: dark)');

export function useTheme() {
  const [dark, setDark] = React.useState(query.matches);
  React.useEffect(() => { const f = () => setDark(query.matches); query.addEventListener('change', f); return () => query.removeEventListener('change', f); }, []);
  return { theme: dark ? 'dark' : 'light' };
}
