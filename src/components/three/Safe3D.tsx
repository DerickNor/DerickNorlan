import { Component, Suspense, type ReactNode } from "react";
import { hasWebGL } from "@/lib/webgl";

class ErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

const webgl = typeof window !== "undefined" && hasWebGL();

/**
 * Pembungkus scene 3D: kalau WebGL tidak tersedia atau scene error,
 * tampilkan fallback — sisa website tetap jalan normal.
 */
export default function Safe3D({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  if (!webgl) return <>{fallback}</>;
  return (
    <ErrorBoundary fallback={fallback}>
      <Suspense fallback={null}>{children}</Suspense>
    </ErrorBoundary>
  );
}
