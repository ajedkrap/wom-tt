import { useColorScheme } from 'react-native';

export function useTheme() {
  const scheme = useColorScheme();
  const dark = scheme === 'dark';
  return {
    dark,
    colors: {
      bg: dark ? '#111' : '#fff',
      card: dark ? '#1c1c1e' : '#f2f2f7',
      text: dark ? '#fff' : '#111',
      subtext: dark ? '#aaa' : '#555',
      border: dark ? '#333' : '#ddd',
      primary: '#2e7cf6',
      danger: '#e53935',
      inputBg: dark ? '#1c1c1e' : '#fff',
    },
  };
}
