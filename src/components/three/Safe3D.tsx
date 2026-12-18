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
 * Wraps a 3D scene: if WebGL is unavailable or the scene throws,
 * render the fallback so the rest of the site keeps working.
 */
export default function Safe3D({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  if (!webgl) return <>{fallback}</>;
  return (
    <ErrorBoundary fallback={fallback}>
      <Suspense fallback={null}>{children}</Suspense>
    </ErrorBoundary>
  );
}
