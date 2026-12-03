import type { PropsWithChildren } from 'react';

interface ShelfLevelProps extends PropsWithChildren {
  shelfNumber: number;
}

export default function ShelfLevel({ children, shelfNumber }: ShelfLevelProps) {
  return (
    <section className="container-shelf" aria-label={'Prateleira ' + shelfNumber}>
      {children}
    </section>
  );
}
