interface LoadingScreenProps {
  message?: string
  hint?: string
}

export function LoadingScreen({
  message = 'Loading E-Store Admin...',
  hint,
}: LoadingScreenProps) {
  return (
    <div className="fullscreen-state" role="status" aria-live="polite">
      <div className="state-card">
        <div className="spinner" aria-hidden="true" />
        <p className="state-title">{message}</p>
        {hint && <p className="muted-text">{hint}</p>}
      </div>
    </div>
  )
}
