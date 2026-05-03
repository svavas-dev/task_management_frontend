/* ── Loading Spinner ── */
export default function LoadingSpinner({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
      <div className="relative w-12 h-12 mb-4">
        <div className="absolute inset-0 rounded-full border-[3px] border-surface-200" />
        <div className="absolute inset-0 rounded-full border-[3px] border-primary-500 border-t-transparent animate-spin" />
      </div>
      <p className="text-sm text-surface-500 font-medium">{message}</p>
    </div>
  );
}
