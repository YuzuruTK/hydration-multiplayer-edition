import type { PropsWithChildren } from 'react';

export default function ShelfContent({ children }: PropsWithChildren) {
  return <div className="container-shelf-items">{children}</div>;
}
