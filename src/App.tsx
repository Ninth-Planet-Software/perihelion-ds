import { useEffect, useState } from 'react';
import { Copy } from 'lucide-react';
import {
  Breadcrumbs,
  Button,
  Card,
  ExternalLink,
  FilterChips,
  Modal,
  Nav,
  PageHeader,
  StatGroup,
  ThemeToggle,
  type BadgeTone,
} from './index';
import styles from './App.module.css';

// A playground for `pnpm dev`: a sample page built only from the package's
// public API (./index), to try components together outside Storybook.

type ReleaseStatus = 'live' | 'draft' | 'rejected';

interface Release {
  version: string;
  summary: string;
  status: ReleaseStatus;
}

const releases: Release[] = [
  {
    version: '0.3.0',
    summary: 'Stat groups and filter chips.',
    status: 'draft',
  },
  {
    version: '0.2.0',
    summary: 'Navigation, page headers and the theme toggle.',
    status: 'live',
  },
  {
    version: '0.1.1',
    summary: 'A modal that kept its light background in dark mode.',
    status: 'rejected',
  },
  { version: '0.1.0', summary: 'Buttons, badges and cards.', status: 'live' },
];

const statusTones: Record<ReleaseStatus, BadgeTone> = {
  live: 'success',
  draft: 'neutral',
  rejected: 'danger',
};

const statusLabels: Record<ReleaseStatus, string> = {
  live: 'Live',
  draft: 'Draft',
  rejected: 'Rejected',
};

const brands = [
  { value: 'amber', label: 'Amber' },
  { value: 'coral', label: 'Coral' },
  { value: 'indigo', label: 'Indigo' },
];

/** Sets data-brand on <html>. Amber is the default, so it needs no attribute. */
function useBrand() {
  const [brand, setBrand] = useState('amber');

  useEffect(() => {
    const rootElement = document.documentElement;
    if (brand === 'amber') {
      delete rootElement.dataset.brand;
    } else {
      rootElement.dataset.brand = brand;
    }
  }, [brand]);

  return [brand, setBrand] as const;
}

function App() {
  const [brand, setBrand] = useBrand();
  const [statusFilter, setStatusFilter] = useState('all');
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);
  const closeArchive = () => setIsArchiveOpen(false);

  const shownReleases =
    statusFilter === 'all'
      ? releases
      : releases.filter((release) => release.status === statusFilter);

  return (
    <div className={styles.playgroundPage}>
      <header className={styles.siteHeader}>
        <Nav label="Main">
          <Nav.Link href="#">Home</Nav.Link>
          <Nav.Link href="#" current="section">
            Projects
          </Nav.Link>
          <Nav.Link href="#">Settings</Nav.Link>
        </Nav>
        <ThemeToggle />
      </header>

      <main className={styles.playgroundMain}>
        <PageHeader
          breadcrumbs={
            <Breadcrumbs
              items={[
                { label: 'Home', href: '#' },
                { label: 'Projects', href: '#' },
                { label: 'Perihelion' },
              ]}
            />
          }
          eyebrow="Project"
          title="Perihelion"
          subtitle="A React design system: components, tokens and themes."
          actions={
            <>
              <Button.Icon
                icon={Copy}
                label="Copy project link"
                onClick={() => {}}
              />
              <Button onClick={() => setIsArchiveOpen(true)}>Archive</Button>
              <Button.Link href="#" primary>
                New release
              </Button.Link>
            </>
          }
        />

        <StatGroup>
          <StatGroup.Stat
            label="Components"
            value={14}
            detail="+4 this month"
            detailTone="success"
          />
          <StatGroup.Stat label="Stories" value={105} detail="all passing" />
          <StatGroup.Stat
            label="Open issues"
            value={3}
            detail="1 needs review"
            detailTone="warning"
          />
        </StatGroup>

        <section
          className={styles.playgroundSection}
          aria-labelledby="releases-heading"
        >
          <h2 id="releases-heading">Releases</h2>
          <FilterChips
            label="Filter releases by status"
            options={[
              { value: 'all', label: 'All', count: releases.length },
              ...(['live', 'draft', 'rejected'] as const).map((status) => ({
                value: status,
                label: statusLabels[status],
                count: releases.filter((release) => release.status === status)
                  .length,
              })),
            ]}
            value={statusFilter}
            onChange={setStatusFilter}
          />
          <ul className={styles.releaseList}>
            {shownReleases.map((release) => (
              <li key={release.version}>
                <Card>
                  <Card.Tag>Release</Card.Tag>
                  <Card.Title>Version {release.version}</Card.Title>
                  <Card.Content>{release.summary}</Card.Content>
                  <Card.Status tone={statusTones[release.status]}>
                    {statusLabels[release.status]}
                  </Card.Status>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className={styles.siteFooter}>
        <FilterChips
          label="Brand"
          showLabel
          options={brands}
          value={brand}
          onChange={setBrand}
        />
        <p>
          Icons from{' '}
          <ExternalLink href="https://lucide.dev">Lucide</ExternalLink>.
        </p>
      </footer>

      <Modal isOpen={isArchiveOpen} onRequestClose={closeArchive}>
        <Modal.Title>Archive this project?</Modal.Title>
        <Modal.Content>
          <p>
            It's hidden from your dashboard, and you can restore it at any time.
          </p>
        </Modal.Content>
        <Modal.Actions>
          <Button onClick={closeArchive}>Cancel</Button>
          <Button.Primary onClick={closeArchive}>
            Archive project
          </Button.Primary>
        </Modal.Actions>
      </Modal>
    </div>
  );
}

export default App;
