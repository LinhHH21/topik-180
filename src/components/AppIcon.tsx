export function AppIcon({ size, className }: { size: number; className: string }) {
  return (
    <picture className="contents">
      <source media="(min-resolution: 2dppx)" srcSet="/icons/icon-192.png?v=3d" />
      <img src="/icons/icon-64.png?v=3d" alt="TOPIK 180 Logo"
        width={size} height={size} className={className} />
    </picture>
  );
}
