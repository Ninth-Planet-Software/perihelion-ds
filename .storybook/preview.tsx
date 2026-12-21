import type { Decorator, Preview } from '@storybook/react-vite';
import '../src/global.css';

// Sets data-theme and data-brand on <html> from the toolbar.
// Theme "system" removes data-theme so prefers-color-scheme decides.
// Brand "amber" is the default on :root, so it removes data-brand.
const withThemeAndBrand: Decorator = (Story, context) => {
  const { theme, brand } = context.globals;
  const rootElement = document.documentElement;
  if (theme === 'light' || theme === 'dark') {
    rootElement.dataset.theme = theme;
  } else {
    delete rootElement.dataset.theme;
  }
  if (brand && brand !== 'amber') {
    rootElement.dataset.brand = brand;
  } else {
    delete rootElement.dataset.brand;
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
    brand: {
      description: 'Brand palette',
      toolbar: {
        title: 'Brand',
        icon: 'paintbrush',
        items: [
          { value: 'amber', title: 'Solar Amber (default)' },
          { value: 'coral', title: 'Corona Coral' },
          { value: 'indigo', title: 'Deep Indigo' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'system',
    brand: 'amber',
  },
  decorators: [withThemeAndBrand],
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
      test: 'todo',
    },
  },
};

export default preview;
