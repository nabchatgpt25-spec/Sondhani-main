import React from 'react';

export const DataTableShell: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div
    className={`w-full overflow-x-auto rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-xs)] ${className}`}
  >
    <table className="w-full text-left border-collapse text-xs sm:text-[13px]">{children}</table>
  </div>
);

export const TableHead: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <thead className="bg-[var(--bg-inset)] border-b border-[var(--border-subtle)] text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
    {children}
  </thead>
);

export const Th: React.FC<
  React.ThHTMLAttributes<HTMLTableCellElement> & { numeric?: boolean }
> = ({ numeric = false, className = '', children, ...props }) => (
  <th
    scope="col"
    className={`px-4 py-3 font-semibold whitespace-nowrap ${
      numeric ? 'text-right tabular-nums' : 'text-left'
    } ${className}`}
    {...props}
  >
    {children}
  </th>
);

export const Tr: React.FC<React.HTMLAttributes<HTMLTableRowElement>> = ({
  className = '',
  children,
  ...props
}) => (
  <tr
    className={`border-b last:border-b-0 border-[var(--border-subtle)] hover:bg-[var(--bg-canvas)]/70 transition-colors ${className}`}
    {...props}
  >
    {children}
  </tr>
);

export const Td: React.FC<
  React.TdHTMLAttributes<HTMLTableCellElement> & { numeric?: boolean }
> = ({ numeric = false, className = '', children, ...props }) => (
  <td
    className={`px-4 py-3 text-[var(--text-primary)] align-middle ${
      numeric ? 'text-right font-mono tabular-nums' : 'text-left'
    } ${className}`}
    {...props}
  >
    {children}
  </td>
);
