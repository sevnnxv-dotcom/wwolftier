import { useEffect, useRef } from "react";
import { ClerkProvider, SignIn, SignUp, useAuth, useClerk } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Redirect, Route, Router as WouterRouter, Switch, useLocation } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Admin from "@/pages/Admin";
import {
  getGetCurrentAccountQueryKey,
  useGetCurrentAccount,
} from "@workspace/api-client-react";

const queryClient = new QueryClient();
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;

if (!clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY.");
}

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "#b96cf0",
    colorForeground: "#e8edf6",
    colorMutedForeground: "#9aa9bd",
    colorDanger: "#fb7185",
    colorBackground: "#111a27",
    colorInput: "#0b111b",
    colorInputForeground: "#e8edf6",
    colorNeutral: "#e8edf6",
    fontFamily: "Rajdhani, sans-serif",
    borderRadius: "0.75rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-[#111a27] border border-[#263244] rounded-2xl w-[440px] max-w-full overflow-hidden",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-[#f2f5fb] font-bold",
    headerSubtitle: "text-[#aab7c8]",
    socialButtonsBlockButtonText: "text-[#e8edf6] font-semibold",
    formFieldLabel: "text-[#d3dce8] font-semibold",
    footerActionLink: "text-[#d6a0fa] font-semibold",
    footerActionText: "text-[#aab7c8]",
    dividerText: "text-[#9aa9bd]",
    identityPreviewEditButton: "text-[#d6a0fa]",
    formFieldSuccessText: "text-[#75d8d0]",
    alertText: "text-[#fb7185]",
    logoBox: "rounded-lg",
    logoImage: "rounded-lg",
    socialButtonsBlockButton: "border border-[#334258] bg-[#172233] hover:bg-[#1d2b3f]",
    formButtonPrimary: "bg-[#9c59cd] hover:bg-[#b96cf0] text-white font-bold",
    formFieldInput: "border-[#334258] bg-[#0b111b] text-[#e8edf6]",
    footerAction: "border-t border-[#263244]",
    dividerLine: "bg-[#334258]",
    alert: "border border-[#7f3442] bg-[#351d27]",
    otpCodeFieldInput: "border-[#334258] bg-[#0b111b] text-[#e8edf6]",
    formFieldRow: "gap-2",
    main: "text-[#e8edf6]",
  },
};

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const client = useQueryClient();
  const lastUserRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (lastUserRef.current !== undefined && lastUserRef.current !== userId) {
        client.clear();
      }
      lastUserRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, client]);

  return null;
}

function LoadingPage() {
  return <main className="auth-loading">Loading your account…</main>;
}

function HomeRedirect() {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) return <LoadingPage />;
  return isSignedIn ? <Redirect to="/portal" /> : <Home />;
}

function UserPortal() {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) return <LoadingPage />;
  return isSignedIn ? <Home /> : <Redirect to="/" />;
}

function AdminRoute() {
  const { isLoaded, isSignedIn } = useAuth();
  const account = useGetCurrentAccount({
    query: {
      enabled: isSignedIn === true,
      retry: false,
      queryKey: getGetCurrentAccountQueryKey(),
    },
  });
  if (!isLoaded || (isSignedIn && account.isLoading)) return <LoadingPage />;
  if (!isSignedIn) return <Redirect to="/sign-in" />;
  if (!["admin", "helper", "tester"].includes(account.data?.role ?? "user")) {
    return (
      <main className="auth-loading">
        <section>
          <h1>Staff access only</h1>
          <p>Your account can view the rankings but cannot manage tiers.</p>
          <a href={`${basePath}/portal`}>Return to rankings</a>
        </section>
      </main>
    );
  }
  return <Admin />;
}

function SignInPage() {
  return (
    <div className="auth-screen">
      <SignIn
        routing="path"
        path={`${basePath}/sign-in`}
        signUpUrl={`${basePath}/sign-up`}
      />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="auth-screen">
      <SignUp
        routing="path"
        path={`${basePath}/sign-up`}
        signInUrl={`${basePath}/sign-in`}
      />
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomeRedirect} />
      <Route path="/portal" component={UserPortal} />
      <Route path="/admin" component={AdminRoute} />
      <Route path="/sign-in/*?" component={SignInPage} />
      <Route path="/sign-up/*?" component={SignUpPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function ClerkRoutes() {
  const [, setLocation] = useLocation();
  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "Welcome back",
            subtitle: "Sign in to manage the Wolf rankings",
          },
        },
        signUp: {
          start: {
            title: "Create your Wolf account",
            subtitle: "Join the player rankings",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <TooltipProvider>
          <Router />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkRoutes />
    </WouterRouter>
  );
}

export default App;
