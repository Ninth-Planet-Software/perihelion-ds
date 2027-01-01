import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent } from 'storybook/test';
import {
  CircleCheck,
  Pencil,
  Plus,
  Settings,
  Trash,
  TriangleExclamationPoint,
} from 'lucide-react';
import { Avatar } from '@components/Avatar/Avatar';
import { Badge } from '@components/Badge/Badge';
import { Breadcrumbs } from '@components/Breadcrumbs/Breadcrumbs';
import { Button } from '@components/Button/Button';
import { Card } from '@components/Card/Card';
import { Checkbox } from '@components/Checkbox/Checkbox';
import { Eyebrow } from '@components/Eyebrow/Eyebrow';
import { Combobox } from '@components/Combobox/Combobox';
import { DataTable } from '@components/DataTable/DataTable';
import { ExternalLink } from '@components/ExternalLink/ExternalLink';
import { FilterChips } from '@components/FilterChips/FilterChips';
import { Icon } from '@components/Icon/Icon';
import { Menu } from '@components/Menu/Menu';
import Modal from '@components/Modal/Modal';
import { Nav } from '@components/Nav/Nav';
import { PageHeader } from '@components/PageHeader/PageHeader';
import { ProfileSwitcher } from '@components/ProfileSwitcher/ProfileSwitcher';
import { Select } from '@components/Select/Select';
import { RadioGroup } from '@components/RadioGroup/RadioGroup';
import { Sheet } from '@components/Sheet/Sheet';
import { StatGroup } from '@components/StatGroup/StatGroup';
import { Textarea } from '@components/Textarea/Textarea';
import { TextInput } from '@components/TextInput/TextInput';
import { ThemeToggle } from '@components/ThemeToggle/ThemeToggle';
import { Tooltip } from '@components/Tooltip/Tooltip';
import { Wizard } from '@components/Wizard/Wizard';
import styles from './AllComponents.module.css';

// Every component on one page, following the Theme and Brand toolbar menus.
// Add new components here as they're built.

function FilterChipsExample() {
  const [category, setCategory] = useState('all');
  return (
    <FilterChips
      label="Filter posts"
      showLabel
      options={[
        { value: 'all', label: 'All', count: 24 },
        { value: 'design', label: 'Design', count: 8 },
        { value: 'code', label: 'Code', count: 12 },
      ]}
      value={category}
      onChange={setCategory}
    />
  );
}

function CheckboxExample() {
  const [weeklySummary, setWeeklySummary] = useState(true);
  const [analytics, setAnalytics] = useState(false);
  return (
    <div className={styles.variantRow}>
      <Checkbox
        label="Weekly summary"
        checked={weeklySummary}
        onChange={setWeeklySummary}
      />
      <Checkbox
        label="Anonymous analytics"
        checked={analytics}
        onChange={setAnalytics}
      />
      <Checkbox label="Disabled" checked={false} onChange={() => {}} disabled />
      <Checkbox
        label="Disabled, checked"
        checked
        onChange={() => {}}
        disabled
      />
    </div>
  );
}

function MenuExample() {
  const [sortOrder, setSortOrder] = useState('newest');
  return (
    <Menu trigger="Options">
      <Menu.Item icon={Pencil} onSelect={() => {}}>
        Rename
      </Menu.Item>
      <Menu.Link href="#" icon={Settings}>
        Settings
      </Menu.Link>
      <Menu.Separator />
      <Menu.RadioGroup
        label="Sort by"
        value={sortOrder}
        onChange={setSortOrder}
      >
        <Menu.Radio value="newest">Newest</Menu.Radio>
        <Menu.Radio value="oldest">Oldest</Menu.Radio>
      </Menu.RadioGroup>
    </Menu>
  );
}

function SheetDemo() {
  const [isOpen, setIsOpen] = useState(false);
  const closeSheet = () => setIsOpen(false);
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open sheet</Button>
      <Sheet isOpen={isOpen} onRequestClose={closeSheet} title="Share project">
        <p>Anyone with the link can view the project.</p>
        <Button.Primary onClick={closeSheet}>Copy link</Button.Primary>
      </Sheet>
    </>
  );
}

function WizardExample() {
  return (
    <Wizard
      steps={[
        { label: 'Account', content: <p>Your email and password</p> },
        { label: 'Profile', content: <p>Your name and photo</p> },
        { label: 'Done', content: <p>All set</p> },
      ]}
      onComplete={() => {}}
    />
  );
}

function ProfileSwitcherExample() {
  const [currentId, setCurrentId] = useState('sam');
  return (
    <ProfileSwitcher
      profiles={[
        { id: 'sam', name: 'Sam Rivers' },
        { id: 'alex', name: 'Alex Chen' },
      ]}
      currentId={currentId}
      onSwitch={setCurrentId}
      onAdd={() => {}}
    />
  );
}

function ComboboxExample() {
  const [text, setText] = useState('');
  return (
    <Combobox
      label="Company"
      hint="Type to see suggestions"
      value={text}
      onChange={setText}
      options={[
        { value: 'acme', label: 'Acme Corp', description: 'Manufacturing' },
        { value: 'globex', label: 'Globex', description: 'Energy' },
        { value: 'initech', label: 'Initech', description: 'Software' },
      ]}
      onSelect={(option) => setText(option.label)}
      onCreate={setText}
    />
  );
}

function RadioGroupExample() {
  const [plan, setPlan] = useState('pro');
  return (
    <RadioGroup
      label="Plan"
      value={plan}
      onChange={setPlan}
      options={[
        { value: 'free', label: 'Free', hint: 'One project' },
        { value: 'pro', label: 'Pro', hint: 'Unlimited projects' },
        { value: 'legacy', label: 'Legacy', disabled: true },
      ]}
    />
  );
}

function ModalDemo() {
  const [isOpen, setIsOpen] = useState(false);
  const closeModal = () => setIsOpen(false);
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open dialog</Button>
      <Modal isOpen={isOpen} onRequestClose={closeModal}>
        <Modal.Title>Archive this project?</Modal.Title>
        <Modal.Content>
          <p>
            It's hidden from your dashboard, and you can restore it at any time.
          </p>
        </Modal.Content>
        <Modal.Actions>
          <Button onClick={closeModal}>Cancel</Button>
          <Button.Primary onClick={closeModal}>Archive project</Button.Primary>
        </Modal.Actions>
      </Modal>
    </>
  );
}

interface VariantProps {
  caption: string;
  children: React.ReactNode;
}

function Variant({ caption, children }: VariantProps) {
  return (
    <figure className={styles.variantFigure}>
      <figcaption className={styles.variantCaption}>{caption}</figcaption>
      {children}
    </figure>
  );
}

function AllComponents() {
  return (
    <div className={styles.allComponentsPage}>
      <h1>All components</h1>
      <p>
        Use the Theme and Brand toolbar menus to see every component in that
        combination.
      </p>

      <section
        className={styles.componentSection}
        aria-labelledby="button-heading"
      >
        <h2 id="button-heading">Button</h2>
        <div className={styles.variantRow}>
          <Variant caption="Default">
            <Button onClick={() => {}}>Default</Button>
          </Variant>
          <Variant caption="Primary">
            <Button.Primary onClick={() => {}}>Primary</Button.Primary>
          </Variant>
          <Variant caption="Tertiary">
            <Button.Tertiary onClick={() => {}}>Tertiary</Button.Tertiary>
          </Variant>
          <Variant caption="Disabled">
            <Button onClick={() => {}} disabled>
              Disabled
            </Button>
          </Variant>
          <Variant caption="Primary disabled">
            <Button.Primary onClick={() => {}} disabled>
              Primary disabled
            </Button.Primary>
          </Variant>
          <Variant caption="As a link">
            <Button.Link href="#">Read the docs</Button.Link>
          </Variant>
          <Variant caption="Primary, to another site">
            <Button.Link href="https://lucide.dev" primary external>
              Browse icons
            </Button.Link>
          </Variant>
        </div>
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="avatar-heading"
      >
        <h2 id="avatar-heading">Avatar</h2>
        <div className={styles.iconRow}>
          <Avatar name="Ada Lovelace" size="sm" />
          <Avatar name="Grace Hopper" />
          <Avatar name="Alan Turing" size="lg" colour="indigo" />
        </div>
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="badge-heading"
      >
        <h2 id="badge-heading">Badge</h2>
        <div className={styles.variantRow}>
          <Variant caption="Neutral">
            <Badge>Draft</Badge>
          </Variant>
          <Variant caption="Accent">
            <Badge tone="accent">New</Badge>
          </Variant>
          <Variant caption="Success">
            <Badge tone="success">Live</Badge>
          </Variant>
          <Variant caption="Warning">
            <Badge tone="warning">In progress</Badge>
          </Variant>
          <Variant caption="Danger">
            <Badge tone="danger">Rejected</Badge>
          </Variant>
          <Variant caption="Info">
            <Badge tone="info">Beta</Badge>
          </Variant>
          <Variant caption="With icon">
            <Badge tone="success" icon={CircleCheck}>
              Published
            </Badge>
          </Variant>
          <Variant caption="Categories">
            <span className={styles.variantRow}>
              <Badge category="blue">Design</Badge>
              <Badge category="coral">Travel</Badge>
              <Badge category="indigo">Music</Badge>
            </span>
          </Variant>
        </div>
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="breadcrumbs-heading"
      >
        <h2 id="breadcrumbs-heading">Breadcrumbs</h2>
        <Breadcrumbs
          items={[
            { label: 'Home', href: '#' },
            { label: 'Projects', href: '#' },
            { label: 'Perihelion' },
          ]}
        />
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="nav-heading"
      >
        <h2 id="nav-heading">Nav</h2>
        <Nav label="Nav example">
          <Nav.Link href="#" current="page">
            Home
          </Nav.Link>
          <Nav.Link href="#">Blog</Nav.Link>
          <Nav.Link href="#">Projects</Nav.Link>
        </Nav>
        <Nav label="Underlined nav example" variant="underline">
          <Nav.Link href="#" current="page">
            Home
          </Nav.Link>
          <Nav.Link href="#">Blog</Nav.Link>
          <Nav.Link href="#">Projects</Nav.Link>
        </Nav>
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="external-link-heading"
      >
        <h2 id="external-link-heading">External link</h2>
        <p>
          Icons come from{' '}
          <ExternalLink href="https://lucide.dev">Lucide</ExternalLink>.
        </p>
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="text-input-heading"
      >
        <h2 id="text-input-heading">Text input</h2>
        <div className={styles.formColumn}>
          <TextInput label="Full name" hint="As it appears on your ID" />
          <TextInput
            label="Email"
            type="email"
            defaultValue="ada.example.com"
            error="Enter an email address with an @"
            required
          />
          <TextInput label="Username" defaultValue="ada" disabled />
        </div>
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="textarea-heading"
      >
        <h2 id="textarea-heading">Textarea</h2>
        <div className={styles.formColumn}>
          <Textarea label="Notes" hint="Only you can see these." />
        </div>
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="select-heading"
      >
        <h2 id="select-heading">Select</h2>
        <div className={styles.formColumn}>
          <Select
            label="Country"
            placeholder="Choose a country"
            options={[
              { value: 'ca', label: 'Canada' },
              { value: 'mx', label: 'Mexico' },
              { value: 'us', label: 'United States' },
            ]}
          />
        </div>
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="combobox-heading"
      >
        <h2 id="combobox-heading">Combobox</h2>
        <div className={styles.formColumn}>
          <ComboboxExample />
        </div>
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="radio-group-heading"
      >
        <h2 id="radio-group-heading">Radio group</h2>
        <RadioGroupExample />
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="theme-toggle-heading"
      >
        <h2 id="theme-toggle-heading">Theme toggle</h2>
        <div className={styles.variantRow}>
          <Variant caption="Buttons">
            <ThemeToggle />
          </Variant>
          <Variant caption="Menu, without System">
            <ThemeToggle
              label="Theme menu"
              display="menu"
              includeSystem={false}
            />
          </Variant>
        </div>
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="filter-chips-heading"
      >
        <h2 id="filter-chips-heading">Filter chips</h2>
        <FilterChipsExample />
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="checkbox-heading"
      >
        <h2 id="checkbox-heading">Checkbox</h2>
        <CheckboxExample />
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="menu-heading"
      >
        <h2 id="menu-heading">Menu</h2>
        <MenuExample />
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="profile-switcher-heading"
      >
        <h2 id="profile-switcher-heading">Profile switcher</h2>
        <ProfileSwitcherExample />
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="sheet-heading"
      >
        <h2 id="sheet-heading">Sheet</h2>
        <SheetDemo />
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="stat-group-heading"
      >
        <h2 id="stat-group-heading">Stats</h2>
        <StatGroup>
          <StatGroup.Stat
            label="Posts written"
            value={128}
            detail="this year"
          />
          <StatGroup.Stat
            label="Visitors"
            value="4,210"
            detail="+12% this month"
            detailTone="success"
          />
          <StatGroup.Stat label="Open issues" value={7} />
        </StatGroup>
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="page-header-heading"
      >
        <h2 id="page-header-heading">Page header</h2>
        <Variant caption="With breadcrumbs and actions (heading level 3 here; 1 on a real page)">
          <PageHeader
            headingLevel={3}
            breadcrumbs={
              <Breadcrumbs
                label="Page header example"
                items={[
                  { label: 'Home', href: '#' },
                  { label: 'Projects', href: '#' },
                  { label: 'Perihelion' },
                ]}
              />
            }
            eyebrow="Projects"
            title="Perihelion"
            subtitle="A design system for our apps."
            actions={
              <Button.Primary onClick={() => {}}>New page</Button.Primary>
            }
          />
        </Variant>
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="eyebrow-heading"
      >
        <h2 id="eyebrow-heading">Eyebrow</h2>
        <div className={styles.variantRow}>
          <Variant caption="Accent (page headers)">
            <Eyebrow>Projects</Eyebrow>
          </Variant>
          <Variant caption="Muted (Card.Tag)">
            <Eyebrow tone="muted">Featured</Eyebrow>
          </Variant>
        </div>
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="card-heading"
      >
        <h2 id="card-heading">Card</h2>
        <div className={styles.variantGrid}>
          <Variant caption="Basic">
            <Card>
              <Card.Title>Basic card</Card.Title>
              <Card.Content>Title and content only.</Card.Content>
            </Card>
          </Variant>
          <Variant caption="With icon, tag and status">
            <Card>
              <Card.Icon size="medium">★</Card.Icon>
              <Card.Tag>Featured</Card.Tag>
              <Card.Title>Full card</Card.Title>
              <Card.Content>All sub-components composed together.</Card.Content>
              <Card.Status>Published</Card.Status>
            </Card>
          </Variant>
          <Variant caption="As link (tab to it to see the accent line)">
            <Card url="https://example.com">
              <Card.Tag>External</Card.Tag>
              <Card.Title>Linked card</Card.Title>
              <Card.Content>Opens in a new tab.</Card.Content>
            </Card>
          </Variant>
        </div>
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="icon-heading"
      >
        <h2 id="icon-heading">Icon</h2>
        <div className={styles.variantRow}>
          <Variant caption="Sizes sm to xl">
            <div className={styles.iconRow}>
              <Icon icon={Settings} size="sm" />
              <Icon icon={Settings} size="md" />
              <Icon icon={Settings} size="lg" />
              <Icon icon={Settings} size="xl" />
            </div>
          </Variant>
          <Variant caption="Labelled">
            <Icon icon={TriangleExclamationPoint} label="Warning" />
          </Variant>
          <Variant caption="In a button">
            <Button onClick={() => {}}>
              <Icon icon={Plus} size="sm" /> Add item
            </Button>
          </Variant>
          <Variant caption="Icon-only buttons (hover or tab to see the label)">
            <div className={styles.iconRow}>
              <Button.Icon icon={Pencil} label="Edit" onClick={() => {}} />
              <Button.Icon
                icon={Trash}
                label="Delete"
                onClick={() => {}}
                primary
              />
              <Button.Icon
                icon={Plus}
                label="Add"
                onClick={() => {}}
                disabled
              />
            </div>
          </Variant>
        </div>
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="tooltip-heading"
      >
        <h2 id="tooltip-heading">Tooltip</h2>
        <Variant caption="Hover or tab to the button">
          <Tooltip content="Saves a draft. Publish it separately.">
            <Button onClick={() => {}}>Save draft</Button>
          </Tooltip>
        </Variant>
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="modal-heading"
      >
        <h2 id="modal-heading">Modal</h2>
        <ModalDemo />
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="wizard-heading"
      >
        <h2 id="wizard-heading">Wizard</h2>
        <WizardExample />
      </section>

      <section
        className={styles.componentSection}
        aria-labelledby="data-table-heading"
      >
        <h2 id="data-table-heading">Data table</h2>
        <DataTable
          caption="Applications"
          captionHidden
          rows={[
            { id: 1, company: 'Globex', salary: 98000 },
            { id: 2, company: 'Acme Corp', salary: 120000 },
          ]}
          getRowKey={(row) => row.id}
          columns={[
            {
              key: 'company',
              header: 'Company',
              render: (row) => row.company,
              sortValue: (row) => row.company,
              isRowHeader: true,
            },
            {
              key: 'salary',
              header: 'Salary',
              render: (row) => '$' + row.salary.toLocaleString('en-US'),
              sortValue: (row) => row.salary,
              align: 'end',
            },
          ]}
        />
      </section>
    </div>
  );
}

const meta = {
  title: 'Overview/All Components',
  component: AllComponents,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof AllComponents>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Gallery: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('heading', { level: 2, name: 'Button' })
    ).toBeVisible();
    await expect(
      canvas.getByRole('heading', { level: 2, name: 'Badge' })
    ).toBeVisible();
    await expect(
      canvas.getByRole('heading', { level: 2, name: 'Breadcrumbs' })
    ).toBeVisible();
    await expect(
      canvas.getByRole('navigation', { name: 'Breadcrumb' })
    ).toBeVisible();
    await expect(
      canvas.getByRole('link', { name: 'Lucide (opens in a new tab)' })
    ).toBeVisible();
    await expect(canvas.getByRole('group', { name: 'Theme' })).toBeVisible();
    await expect(
      canvas.getByRole('heading', { level: 2, name: 'Stats' })
    ).toBeVisible();
    await expect(canvas.getByText('Posts written')).toBeVisible();
    await expect(
      canvas.getByRole('group', { name: 'Filter posts' })
    ).toBeVisible();
    await expect(
      canvas.getByRole('checkbox', { name: 'Weekly summary' })
    ).toBeChecked();
    await expect(
      canvas.getByRole('button', { name: 'Options' })
    ).toHaveAttribute('aria-haspopup', 'menu');
    await expect(
      canvas.getByRole('heading', { level: 2, name: 'Nav' })
    ).toBeVisible();
    await expect(
      canvas.getByRole('navigation', { name: 'Nav example' })
    ).toBeVisible();
    await expect(
      canvas.getByRole('heading', { level: 2, name: 'Page header' })
    ).toBeVisible();
    await expect(
      canvas.getByRole('heading', { level: 3, name: 'Perihelion' })
    ).toBeVisible();
    await expect(
      canvas.getByRole('heading', { level: 2, name: 'Eyebrow' })
    ).toBeVisible();
    await expect(
      canvas.getByRole('heading', { level: 2, name: 'Card' })
    ).toBeVisible();
    await expect(
      canvas.getByRole('heading', { level: 2, name: 'Icon' })
    ).toBeVisible();
    await expect(
      canvas.getByRole('heading', { level: 2, name: 'Tooltip' })
    ).toBeVisible();
    await expect(
      canvas.getByRole('heading', { level: 2, name: 'Modal' })
    ).toBeVisible();
    await expect(
      canvas.getByRole('button', { name: 'Save draft' })
    ).toHaveAccessibleDescription('Saves a draft. Publish it separately.');
    await expect(canvas.getByRole('img', { name: 'Warning' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Edit' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Delete' })).toBeVisible();
    await expect(
      canvas.getByRole('link', { name: /linked card/i })
    ).toBeVisible();

    // The modal opens from its button and closes again.
    await userEvent.click(canvas.getByRole('button', { name: 'Open dialog' }));
    await expect(
      canvas.getByRole('dialog', { name: 'Archive this project?' })
    ).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Cancel' }));
    await expect(canvas.queryByRole('dialog')).toBeNull();
  },
};
