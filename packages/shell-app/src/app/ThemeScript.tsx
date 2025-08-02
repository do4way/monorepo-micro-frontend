export default function ThemeScript() {
  const themeScript = `
    (function() {
      // First, check localStorage for the stored theme
      const storedData = localStorage.getItem('app-storage');
      let themeFromStorage = null;
      
      if (storedData) {
        try {
          const parsed = JSON.parse(storedData);
          themeFromStorage = parsed?.state?.theme;
        } catch (e) {
          console.error('Failed to parse theme from localStorage');
        }
      }
      
      // Get cookie value
      const cookieTheme = document.cookie
        .split('; ')
        .find(row => row.startsWith('theme='))
        ?.split('=')[1];
      
      // Determine which theme to use
      // Priority: localStorage > cookie > system preference
      let finalTheme = 'light';
      
      if (themeFromStorage) {
        finalTheme = themeFromStorage;
        // Update cookie if it doesn't match
        if (cookieTheme !== themeFromStorage) {
          document.cookie = 'theme=' + themeFromStorage + '; path=/; max-age=' + (365 * 24 * 60 * 60) + '; SameSite=Lax';
        }
      } else if (cookieTheme) {
        finalTheme = cookieTheme;
      } else {
        // Check system preference
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        finalTheme = prefersDark ? 'dark' : 'light';
      }
      
      // Apply the theme
      document.documentElement.setAttribute('data-theme', finalTheme);
    })();
  `;

  return (
    <script
      dangerouslySetInnerHTML={{ __html: themeScript }}
      suppressHydrationWarning
    />
  );
}