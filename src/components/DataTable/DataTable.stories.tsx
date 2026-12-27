import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { DataTable, type DataTableColumn } from './DataTable';

interface Application {
  id: number;
  company: string;
  role: string;
  applied: string;
  salary: number;
}

const applications: Application[] = [
  {
    id: 1,
    company: 'Globex',
    role: 'Designer',
    applied: '2026-11-02',
    salary: 98000,
  },
  {
    id: 2,
    company: 'Acme Corp',
    role: 'Engineer',
    applied: '2026-10-14',
    salary: 120000,
  },
  {
    id: 3,
    company: 'Initech',
    role: 'Product manager',
    applied: '2026-12-01',
    salary: 110000,
  },
  {
    id: 4,
    company: 'Umbrella Health',
    role: 'Researcher',
    applied: '2026-09-20',
    salary: 87000,
  },
];

const manyApplications: Application[] = Array.from(
  { length: 23 },
  (_, index) => ({
    id: index + 1,
    company: `Company ${String(index + 1).padStart(2, '0')}`,
    role: 'Engineer',
    applied: '2026-12-01',
    salary: 90000 + index * 1000,
  })
);

const columns: DataTableColumn<Application>[] = [
  {
    key: 'company',
    header: 'Company',
    render: (row) => row.company,
    sortValue: (row) => row.company,
    isRowHeader: true,
  },
  { key: 'role', header: 'Role', render: (row) => row.role, hideBelow: 'md' },
  {
    key: 'applied',
    header: 'Applied',
    render: (row) => row.applied,
    sortValue: (row) => row.applied,
    hideBelow: 'sm',
  },
  {
    key: 'salary',
    header: 'Salary',
    render: (row) => `$${row.salary.toLocaleString('en-US')}`,
    sortValue: (row) => row.salary,
    align: 'end',
  },
];

const meta = {
  component: DataTable<Application>,
  parameters: { layout: 'padded' },
  args: {
    caption: 'Applications',
    rows: applications,
    columns,
    getRowKey: (row: Application) => row.id,
  },
} satisfies Meta<typeof DataTable<Application>>;

export default meta;
type Story = StoryObj<typeof meta>;

const bodyRowNames = (table: HTMLElement) =>
  within(table)
    .getAllByRole('rowheader')
    .map((cell) => cell.textContent);

/** A captioned table. Sortable headers are buttons; aria-sort says the order. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const table = canvas.getByRole('table', { name: 'Applications' });
    await expect(bodyRowNames(table)).toEqual([
      'Globex',
      'Acme Corp',
      'Initech',
      'Umbrella Health',
    ]);
    // Role isn't sortable, so its header isn't a button.
    await expect(
      within(table).queryByRole('button', { name: 'Role' })
    ).toBeNull();

    const companyHeader = within(table).getByRole('columnheader', {
      name: 'Company',
    });
    await expect(companyHeader).toHaveAttribute('aria-sort', 'none');
    await userEvent.click(within(companyHeader).getByRole('button'));
    await expect(companyHeader).toHaveAttribute('aria-sort', 'ascending');
    await expect(bodyRowNames(table)).toEqual([
      'Acme Corp',
      'Globex',
      'Initech',
      'Umbrella Health',
    ]);

    await userEvent.click(within(companyHeader).getByRole('button'));
    await expect(companyHeader).toHaveAttribute('aria-sort', 'descending');
    await expect(bodyRowNames(table)[0]).toBe('Umbrella Health');
  },
};

/** Numbers sort as numbers and line up on the end edge. */
export const NumericSort: Story = {
  args: { defaultSort: { key: 'salary', direction: 'descending' } },
  play: async ({ canvas }) => {
    const table = canvas.getByRole('table', { name: 'Applications' });
    await expect(bodyRowNames(table)).toEqual([
      'Acme Corp',
      'Initech',
      'Globex',
      'Umbrella Health',
    ]);
    const salaryCell = within(table).getByText('$120,000');
    await expect(getComputedStyle(salaryCell).textAlign).toBe('end');
  },
};

/** More rows than a page: Previous and Next, and the range shown. */
export const Paging: Story = {
  args: { rows: manyApplications, caption: 'All applications' },
  play: async ({ canvas }) => {
    const table = canvas.getByRole('table', { name: 'All applications' });
    const pages = canvas.getByRole('navigation', { name: 'Table pages' });
    await expect(within(table).getAllByRole('rowheader')).toHaveLength(10);
    await expect(pages).toHaveTextContent('1–10 of 23');
    await expect(
      within(pages).getByRole('button', { name: 'Previous' })
    ).toBeDisabled();

    await userEvent.click(within(pages).getByRole('button', { name: 'Next' }));
    await userEvent.click(within(pages).getByRole('button', { name: 'Next' }));
    await expect(pages).toHaveTextContent('21–23 of 23');
    await expect(within(table).getAllByRole('rowheader')).toHaveLength(3);
    await expect(
      within(pages).getByRole('button', { name: 'Next' })
    ).toBeDisabled();

    // Sorting goes back to the first page.
    await userEvent.click(
      within(table).getByRole('button', { name: /Company/ })
    );
    await expect(pages).toHaveTextContent('1–10 of 23');
  },
};

/** No rows: a message instead. No page controls. */
export const Empty: Story = {
  args: { rows: [], emptyMessage: 'No applications yet.' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No applications yet.')).toBeInTheDocument();
    await expect(canvas.queryByRole('navigation')).toBeNull();
  },
};

/** On a phone, hideBelow columns drop out: Role (md) and Applied (sm). */
export const Mobile: Story = {
  globals: { viewport: { value: 'mobile2', isRotated: false } },
  play: async ({ canvas }) => {
    const table = canvas.getByRole('table', { name: 'Applications' });
    const visibleHeaders = within(table)
      .getAllByRole('columnheader')
      .filter((header) => getComputedStyle(header).display !== 'none')
      .map((header) => header.textContent);
    await expect(visibleHeaders).toEqual(['Company', 'Salary']);
  },
};

/** At desktop width, every column shows. */
export const Wide: Story = {
  play: async ({ canvas }) => {
    const table = canvas.getByRole('table', { name: 'Applications' });
    for (const header of within(table).getAllByRole('columnheader')) {
      await expect(getComputedStyle(header).display).toBe('table-cell');
    }
  },
};
