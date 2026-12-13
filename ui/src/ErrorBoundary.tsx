// SPDX-License-Identifier: Apache-2.0
// Last line of defence: if anything unexpected throws while rendering, show a way out
// instead of a blank white page (important during a live demo).
import { Component, type ReactNode } from "react";
import { clearOps } from "./demoStore";

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="app">
        <div className="banner error" style={{ flexDirection: "column", alignItems: "flex-start" }}>
          <b>Something went wrong.</b>
          <code>{this.state.error.message}</code>
          <div className="row">
            <button onClick={() => location.reload()}>Reload</button>
            <button onClick={() => { clearOps(); location.reload(); }}>Reset demo and reload</button>
          </div>
        </div>
      </div>
    );
  }
}
