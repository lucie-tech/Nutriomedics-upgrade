export function BrandLogo({ height = 52 }: { height?: number; size?: number }) {
  return (
    <img
      src="/assets/images/logo-navy-gold.png"
      alt="Nutriomedics"
      style={{
        height,
        width: 'auto',
        display: 'block',
        objectFit: 'contain',
      }}
    />
  );
}
