/** Renders trusted SVG markup from the icon packages, sized by its container and tinted via currentColor. */
export default function Icon({ svg, className = "", style }: { svg: string; className?: string; style?: React.CSSProperties }) {
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 [&>svg]:h-full [&>svg]:w-full ${className}`}
      style={style}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
