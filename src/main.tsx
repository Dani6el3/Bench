import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { getAccount } from "./lib/auth";
import "./styles.css";
// A cached account can open the library immediately, including offline. A
// provider callback must still be handled by Supabase before changing routes.
if (location.hash === '#/auth' && getAccount().identity && !location.search) {
  history.replaceState(null, '', `${location.pathname}#/`);
}
// Show optional sign-in on a fresh guest launch, without intercepting deep links
// or provider callbacks. Navigation to Home within the app remains unrestricted.
if (
  (!location.hash || location.hash === "#/" || location.hash === "#") &&
  !getAccount().identity &&
  !new URLSearchParams(location.search).has("auth") &&
  !new URLSearchParams(location.search).has("code")
) {
  history.replaceState(null, "", `${location.pathname}${location.search}#/auth`);
}
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: boolean }
> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? (
      <main className="fatal">
        <h1>The app could not open.</h1>
        <p>
          A content or application error occurred. Your saved device data has
          not been cleared.
        </p>
        <button onClick={() => location.reload()}>Try reloading</button>
      </main>
    ) : (
      this.props.children
    );
  }
}
createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);
