/* next/image stand-in for the offline bundle: a plain <img>. */
export default function Image({ src, alt, width, height, className }: { src: string; alt: string; width?: number; height?: number; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} width={width} height={height} className={className} />;
}
