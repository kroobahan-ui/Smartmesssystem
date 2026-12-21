import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href={import.meta.env.BASE_URL}
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Smart Mess System — Hostel Mess Queue & Food Tracker" },
      {
        name: "description",
        content: "Live mess queue length, waiting time and food availability for hostel students.",
      },
      { name: "author", content: "Smart Mess System" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@500;600;700&display=swap",
      },
      { rel: "icon", href: `${import.meta.env.BASE_URL}favicon.ico`, type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthGate>
        <Outlet />
      </AuthGate>
    </QueryClientProvider>
  );
}

function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const STAFF_ACCESS_PASSWORD = "psgitech";
  const [role, setRole] = useState<"student" | "staff" | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [rollNumber, setRollNumber] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [launching, setLaunching] = useState(false);

  useEffect(() => {
    setRole(null);
    setAuthenticated(false);
    setRollNumber(localStorage.getItem("smartmess.rollNumber") ?? "");
  }, []);

  useEffect(() => {
    if (!authenticated || !role) return;
    if (role === "student" && pathname.startsWith("/staff")) {
      void router.navigate({ to: "/" });
    } else if (
      role === "staff" &&
      pathname !== "/staff" &&
      !pathname.startsWith("/staff/") &&
      pathname !== "/menu"
    ) {
      void router.navigate({ to: "/staff" });
    }
  }, [authenticated, pathname, role, router]);

  if (authenticated) {
    if (
      (role === "student" && pathname.startsWith("/staff")) ||
      (role === "staff" &&
        pathname !== "/staff" &&
        !pathname.startsWith("/staff/") &&
        pathname !== "/menu")
    ) {
      return <LaunchScreen />;
    }
    return children;
  }

  if (!role) {
    return (
      <main className="grid min-h-screen place-items-center overflow-hidden px-4 py-8">
        <section className="card-3d relative w-full max-w-md overflow-hidden p-6 text-center sm:p-8">
          <span className="logo-3d mx-auto grid size-20 place-items-center rounded-full font-mono text-xl font-bold tracking-[-0.12em] text-primary-foreground">
            <span className="logo-letter-red">S</span>
            <span className="logo-letter-center">M</span>
            <span className="logo-letter-red">S</span>
          </span>
          <p className="mt-7 font-mono text-[11px] uppercase tracking-[0.2em] text-tomato">
            Smart Mess System
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight">
            Choose your access
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Are you entering as a student or staff member?
          </p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setRole("student");
                setRollNumber("demo");
                setPassword("demo");
              }}
              className="role-choice role-choice-student rounded-2xl px-4 py-4 text-left font-semibold"
            >
              <span className="block text-lg">Student</span>
              <span className="mt-1 block text-xs font-normal text-muted-foreground">
                Roll number login
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRole("staff");
                setRollNumber("demo");
                setPassword("demo");
              }}
              className="role-choice role-choice-staff rounded-2xl px-4 py-4 text-left font-semibold"
            >
              <span className="block text-lg">Staff</span>
              <span className="mt-1 block text-xs font-normal text-muted-foreground">
                Staff ID login
              </span>
            </button>
          </div>
        </section>
      </main>
    );
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedRollNumber = rollNumber.trim().toUpperCase();
    const isDemoAccess = normalizedRollNumber === "DEMO" && password.toLowerCase() === "demo";
    const idPattern = role === "student" ? /^\d{7}$/ : /^\d{6}$/;
    const idLabel = role === "student" ? "roll number" : "staff ID";
    if (!isDemoAccess && !idPattern.test(normalizedRollNumber)) {
      setError(
        `Invalid ${idLabel}. It must contain exactly ${role === "student" ? 7 : 6} digits, or use demo/demo.`,
      );
      return;
    }
    if (!isDemoAccess && role === "student" && !/^\d{6}$/.test(password)) {
      setError("Invalid password. It must contain exactly 6 digits.");
      return;
    }
    if (!isDemoAccess && role === "staff" && password !== STAFF_ACCESS_PASSWORD) {
      setError("Invalid staff password. Use the staff access password or demo/demo.");
      return;
    }
    localStorage.setItem("smartmess.rollNumber", normalizedRollNumber);
    if (role === "staff") {
      localStorage.setItem("smartmess.staffKey", isDemoAccess ? "demo" : password);
    }
    setLaunching(true);
    window.setTimeout(() => {
      setLaunching(false);
      setAuthenticated(true);
      if (role === "staff") {
        void router.navigate({ to: pathname.startsWith("/staff/") ? pathname : "/staff" });
      } else {
        void router.navigate({
          to:
            pathname === "/complaints" || pathname === "/menu" || pathname === "/leave"
              ? pathname
              : "/",
        });
      }
    }, 1100);
  };

  if (launching) return <LaunchScreen role={role} />;
  return (
    <main className="grid min-h-screen place-items-center overflow-hidden px-4 py-8">
      <div className="pointer-events-none fixed -left-24 top-12 size-72 rounded-full bg-tomato/20 blur-3xl" />
      <div className="pointer-events-none fixed -right-24 bottom-8 size-80 rounded-full bg-leaf/15 blur-3xl" />
      <section className="card-3d relative w-full max-w-md overflow-hidden p-6 sm:p-8">
        <div className="absolute -right-10 -top-10 size-36 rounded-full bg-amber/15 blur-2xl" />
        <div className="relative">
          <div className="flex items-center gap-3">
            <span className="logo-3d grid size-12 place-items-center rounded-2xl font-mono text-sm font-bold tracking-[-0.1em] text-primary-foreground">
              <>
                <span className="logo-letter-red">S</span>
                <span className="logo-letter-center">M</span>
                <span className="logo-letter-red">S</span>
              </>
            </span>
            <div>
              <p className="font-display text-2xl font-bold tracking-tight">Smart Mess System</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                Hostel 3 · secure entry
              </p>
            </div>
          </div>
          <div className="mt-9">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-tomato">
              Welcome back
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight">
              {role === "student" ? "Enter the mess." : "Open the counter."}
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {role === "student"
                ? "Sign in with your student roll number to view the live counter."
                : "Sign in with your staff ID to manage the live counter."}
            </p>
          </div>
          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <label className="auth-field auth-field-roll block space-y-2">
              <span className="auth-field-label font-mono text-[11px] uppercase tracking-[0.16em]">
                {role === "student" ? "Roll number" : "Staff ID"}
              </span>
              <input
                value={rollNumber}
                onChange={(event) => setRollNumber(event.target.value)}
                placeholder="demo"
                inputMode="numeric"
                autoComplete="username"
                autoFocus
                className="auth-input w-full rounded-2xl border bg-background/70 px-4 py-3.5 font-mono text-sm uppercase tracking-wider text-foreground outline-none placeholder:text-muted-foreground/60"
              />
            </label>
            <label className="auth-field auth-field-password block space-y-2">
              <span className="auth-field-label font-mono text-[11px] uppercase tracking-[0.16em]">
                Password
              </span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="demo"
                inputMode={role === "staff" ? "text" : "numeric"}
                autoComplete="current-password"
                className="auth-input w-full rounded-2xl border bg-background/70 px-4 py-3.5 text-sm text-foreground outline-none placeholder:text-muted-foreground/60"
              />
            </label>
            {error && (
              <p className="rounded-xl bg-tomato-soft px-3 py-2 text-sm text-tomato">{error}</p>
            )}
            <button
              type="submit"
              className="btn-primary-3d w-full rounded-2xl px-4 py-3.5 font-semibold text-primary-foreground"
            >
              Sign in to Smart Mess System
            </button>
          </form>
          <p className="mt-5 text-center font-mono text-[10px] text-muted-foreground">
            Demo access · your session stays on this device
          </p>
        </div>
      </section>
    </main>
  );
}

function LaunchScreen({ role }: { role?: "student" | "staff" | null }) {
  return (
    <main className="grid min-h-screen place-items-center overflow-hidden px-4">
      <div className="launch-glow pointer-events-none fixed inset-0" />
      <section className="relative text-center">
        <div className="mx-auto grid size-28 place-items-center">
          <span className="logo-3d grid size-24 place-items-center rounded-[2rem] font-mono text-2xl font-bold tracking-[-0.12em] text-primary-foreground">
            <span className="logo-letter-red">S</span>
            <span className="logo-letter-center">M</span>
            <span className="logo-letter-red">S</span>
          </span>
        </div>
        <p className="mt-7 font-display text-2xl font-bold tracking-tight">
          {role === "student" ? "Welcome to Smart Mess System" : "Entering Smart Mess System"}
        </p>
        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          {role === "student" ? "Opening your student counter" : "Preparing your counter"}
        </p>
        <div className="mx-auto mt-5 h-1.5 w-36 overflow-hidden rounded-full bg-soft">
          <span className="block h-full w-1/2 animate-[sm-bar_1.1s_ease-in-out_infinite] rounded-full bg-tomato" />
        </div>
      </section>
    </main>
  );
}
