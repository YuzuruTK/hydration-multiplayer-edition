interface ShelfDividerProps {
  position: 1 | 2 | 3;
}

export default function ShelfDivider({ position }: ShelfDividerProps) {
  return <span className="container-shelf-divider" data-position={position} aria-hidden="true" />;
}
