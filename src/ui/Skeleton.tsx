export default function Skeleton({ height = 18, radius = 12 }: { height?: number; radius?: number }) {
  return <div className="skeleton" style={{ height, borderRadius: radius }} />
}
