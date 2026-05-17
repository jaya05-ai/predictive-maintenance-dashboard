export function AppShell({ children }) {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>
      <main style={{ minHeight: '100vh' }}>
        {children}
      </main>
    </div>
  );
}
