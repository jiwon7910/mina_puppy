export function PawIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M20 30c-4 0-8-4-8-9s4-9 8-9 8 4 8 9-4 9-8 9Zm24 0c-4 0-8-4-8-9s4-9 8-9 8 4 8 9-4 9-8 9ZM14 46c0-8 8-14 18-14s18 6 18 14c0 8-10 12-18 12S14 54 14 46Z"
        fill="currentColor"
        opacity="0.9"
      />
      <circle cx="14" cy="16" r="6" fill="currentColor" opacity="0.55" />
      <circle cx="26" cy="12" r="6" fill="currentColor" opacity="0.55" />
      <circle cx="38" cy="12" r="6" fill="currentColor" opacity="0.55" />
      <circle cx="50" cy="16" r="6" fill="currentColor" opacity="0.55" />
    </svg>
  );
}

export function SparkleIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M12 2l1.1 4.2L17 7.3l-3.9 1.1L12 12l-1.1-3.6L7 7.3l3.9-1.1L12 2Z"
        fill="currentColor"
      />
      <path
        d="M19 13l.7 2.6L22 16.3l-2.3.7L19 19l-.7-2-2.3-.7 2.3-.7L19 13Z"
        fill="currentColor"
        opacity="0.8"
      />
    </svg>
  );
}

