import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  isRouteErrorResponse,
} from "react-router";
import type { Route } from "./+types/root";
import Layout from "./components/Layout";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="light">
      <head>
        <meta charSet="utf-8" />
        <meta content="width=device-width, initial-scale=1.0" name="viewport" />
        <title>GeniusPortal - UCAS Apprenticeships</title>
        <meta
          name="description"
          content="Search and browse UCAS apprenticeship listings. Find your next opportunity."
        />
        <Meta />
        <Links />
      </head>
      <body className="bg-background text-on-background font-body-md min-h-screen antialiased">
        <Layout>{children}</Layout>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (error && error instanceof Error) {
    details = error.message;
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen px-gutter">
      <h1 className="font-display-lg text-display-lg text-primary mb-xs">
        {message}
      </h1>
      <p className="text-body-lg text-on-surface-variant">{details}</p>
    </main>
  );
}
