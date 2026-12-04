// A list of pages, as the product lists its records: a panel of rows, each row one link, with a
// heading row over them. The product's own parts, drawn into plain HTML when the site is built.
import { StaticRouter } from 'react-router-dom';
import { GridRow, RowList, RowListHeading } from '@product/src/ui/parts/lists.tsx';
import { Panel } from '@product/src/ui/parts/panels.tsx';

/** A row: where it leads, its name, and what stands beside the name. */
export type Row = { to: string; name: string; says: string };

const COLS = 'minmax(180px, 2fr) minmax(0, 5fr)';

export function Rows({ label, columns, rows }: { label: string; columns: readonly [string, string]; rows: readonly Row[] }) {
  return (
    <StaticRouter location="/">
      <Panel>
        <RowListHeading columns={columns} cols={COLS} />
        <RowList label={label}>
          {rows.map((row) => (
            <GridRow key={row.to} to={row.to} cols={COLS} tile={null} name={row.name} cells={[row.says]} strong />
          ))}
        </RowList>
      </Panel>
    </StaticRouter>
  );
}
