import type { ReactNode } from "react";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  className?: string;
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  mobileCardRender?: (row: T) => ReactNode;
  emptyState?: ReactNode;
}

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  mobileCardRender,
  emptyState,
}: DataTableProps<T>) {
  if (data.length === 0 && emptyState) {
    return <>{emptyState}</>;
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-card border border-border bg-card shadow-sm md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-background/80">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 text-xs font-semibold text-muted-foreground ${
                    col.className ?? ""
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.map((row) => (
              <tr
                key={keyExtractor(row)}
                className="transition-colors hover:bg-background/40"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3.5 text-sm text-foreground ${
                      col.className ?? ""
                    }`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 md:hidden">
        {data.map((row) =>
          mobileCardRender ? (
            <div key={keyExtractor(row)}>{mobileCardRender(row)}</div>
          ) : (
            <div
              key={keyExtractor(row)}
              className="space-y-2 rounded-card border border-border bg-card p-4 shadow-sm"
            >
              {columns.map((col) => (
                <div
                  key={col.key}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="text-xs font-medium text-muted-foreground">
                    {col.header}
                  </span>
                  <div className="text-right">{col.render(row)}</div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </>
  );
}
