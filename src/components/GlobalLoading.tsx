
import { useApiLoading } from "../hooks/useApiLoading";
import { LoadingSpinner } from "./Loading";

export default function GlobalLoading() {
  const { isAnyLoading } = useApiLoading();

  if (!isAnyLoading) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-1/2 top-4 z-[90] -translate-x-1/2 rounded-full border border-gray-200 bg-white px-4 py-2 shadow-lg"
    >
      <LoadingSpinner size={19} text="Processing request..." />
    </div>
  );
}
