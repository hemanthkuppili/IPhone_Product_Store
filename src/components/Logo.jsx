export default function Logo({ brandName = 'NEXORA' }) {
  return (
    <span className="logo">
      <svg viewBox="0 0 100 100" width="22" height="22" aria-hidden="true">
        <path d="M20 80V20l60 60V20" fill="none" stroke="currentColor" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {brandName}
    </span>
  )
}
