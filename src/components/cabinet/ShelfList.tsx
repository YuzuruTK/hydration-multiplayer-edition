import type { PropsWithChildren } from 'react';

export default function ShelfList({ children }: PropsWithChildren) {
  return <div className="container-shelf-list">{children}</div>;
}
