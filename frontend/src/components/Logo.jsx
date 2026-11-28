export default function Logo({ size = 28, showName = true }) {
  return (
    <span className="logo">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="var(--accent)" />
        <path d="M10 8h8l5 5v11H10z" fill="#fff" opacity=".96" />
        <path d="M18 8v5h5" fill="#cfd0ff" />
        <rect x="12.5" y="16" width="8" height="1.6" rx=".8" fill="var(--accent)" />
        <rect x="12.5" y="19.5" width="6" height="1.6" rx=".8" fill="var(--accent)" />
      </svg>
      {showName && <span className="logo-name">ResumeForge</span>}
    </span>
  );
}
