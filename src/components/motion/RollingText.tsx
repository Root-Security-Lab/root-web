export function RollingText({ children }: { children: string }) {
  return (
    <span className="rolling-text">
      <span>{children}</span>
      <span aria-hidden>{children}</span>
    </span>
  )
}
