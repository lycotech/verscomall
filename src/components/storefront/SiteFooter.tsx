export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-neutral-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-neutral-500">
        <p>&copy; {new Date().getFullYear()} Verscomall. All rights reserved.</p>
      </div>
    </footer>
  );
}
