import type { Decorator, Preview } from '@storybook/react-vite';
import '../src/global.css';

// Sets data-theme on <html> from the toolbar. "system" removes it so the
// prefers-color-scheme media query decides.
const withTheme: Decorator = (Story, context) => {
  const theme = context.globals.theme;
  const rootElement = document.documentElement;
  if (theme === 'light' || theme === 'dark') {
    rootElement.dataset.theme = theme;
  } else {
    delete rootElement.dataset.theme;
  }
  return <Story />;
};

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Color theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'system', title: 'System' },
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'system',
  },
  decorators: [withTheme],
  parameters: {
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo'
    }
  },
};

export default preview;
