function GhostSkeleton({
  className = "",
  style
} : {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div 
      style={style}
      className={`animate-pulse rounded-md bg-white/[0.06] ${className}`}
    />
  )
}

export default GhostSkeleton;