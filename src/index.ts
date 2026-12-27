// The package's public API. Everything an app imports comes from here.
// Internal building blocks (ChoiceGroup, NewTabNotice, NavContext,
// MenuContext, the tooltip, modal and menu hooks, and useMediaQuery) aren't
// exported, so they can change freely.

// Tokens and base styles: page colours, type, focus ring and the
// light/dark/brand themes. Built into the package's styles.css.
import './global.css';

// Components. Sub-components are on their parent (Card.Title) and also
// exported under their own names (CardTitle): a React Server Component can
// use an export of a "use client" module, but not a property of one.
export {
  Avatar,
  type AvatarColour,
  type AvatarSize,
} from '@components/Avatar/Avatar';
export {
  Badge,
  type BadgeCategory,
  type BadgeTone,
} from '@components/Badge/Badge';
export {
  Breadcrumbs,
  type BreadcrumbItem,
} from '@components/Breadcrumbs/Breadcrumbs';
export {
  Button,
  ButtonLink,
  ButtonPrimary,
  IconButton,
} from '@components/Button/Button';
export { Card } from '@components/Card/Card';
export { CardContent } from '@components/Card/CardContent';
export { CardIcon } from '@components/Card/CardIcon';
export { CardStatus } from '@components/Card/CardStatus';
export { CardTag } from '@components/Card/CardTag';
export { CardTitle } from '@components/Card/CardTitle';
export { Checkbox } from '@components/Checkbox/Checkbox';
export { Eyebrow, type EyebrowTone } from '@components/Eyebrow/Eyebrow';
export { Combobox, type ComboboxOption } from '@components/Combobox/Combobox';
export {
  DataTable,
  type DataTableBreakpoint,
  type DataTableColumn,
} from '@components/DataTable/DataTable';
export {
  type SortDirection,
  type SortState,
} from '@components/DataTable/useTableRows';
export { ExternalLink } from '@components/ExternalLink/ExternalLink';
export {
  Field,
  type FieldControlProps,
  type FieldProps,
} from '@components/Field/Field';
export {
  FilterChips,
  type FilterChipOption,
} from '@components/FilterChips/FilterChips';
export { Icon, type IconSize } from '@components/Icon/Icon';
export { Menu } from '@components/Menu/Menu';
export {
  MenuGroup,
  MenuItem,
  MenuLink,
  MenuRadio,
  MenuRadioGroup,
  MenuSeparator,
} from '@components/Menu/MenuItems';
export {
  default as Modal,
  ModalActions,
  ModalContent,
  ModalTitle,
} from '@components/Modal/Modal';
export { Nav, type NavOrientation } from '@components/Nav/Nav';
export { NavLink } from '@components/Nav/NavLink';
export {
  PageHeader,
  type HeadingLevel,
} from '@components/PageHeader/PageHeader';
export { Select, type SelectOption } from '@components/Select/Select';
export {
  RadioGroup,
  type RadioOption,
} from '@components/RadioGroup/RadioGroup';
export { Sheet, type SheetSide } from '@components/Sheet/Sheet';
export {
  ProfileSwitcher,
  type Profile,
} from '@components/ProfileSwitcher/ProfileSwitcher';
export { StatGroup } from '@components/StatGroup/StatGroup';
export { Stat, type StatDetailTone } from '@components/StatGroup/Stat';
export { Textarea } from '@components/Textarea/Textarea';
export { TextInput } from '@components/TextInput/TextInput';
export { ThemeToggle } from '@components/ThemeToggle/ThemeToggle';
export { useThemeChoice } from '@components/ThemeToggle/useThemeChoice';
export { Tooltip, type TooltipKind } from '@components/Tooltip/Tooltip';
export { type TooltipSide } from '@components/Tooltip/useTooltip';
export { Wizard, type WizardStep } from '@components/Wizard/Wizard';

// Helpers
export type {
  LinkComponentProps,
  LinkComponentType,
} from '@util/linkComponent';
export { navCurrent, type NavCurrent } from '@util/navCurrent';
export {
  applyThemeChoice,
  currentThemeChoice,
  THEME_STORAGE_KEY,
  themeScript,
  type ThemeChoice,
} from '@util/theme';
