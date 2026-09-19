import { AscensionMark } from "@/components/ascension";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { useAuthActions } from "@convex-dev/auth/react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  UserX,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

interface AuthProps {
  redirectAfterAuth?: string;
}

type Mode = "signin" | "signup" | "forgot" | "reset";

const MODE_TITLES: Record<Mode, { title: string; subtitle: string }> = {
  signin: {
    title: "Enter the System",
    subtitle: "Sign in to continue your ascent",
  },
  signup: {
    title: "Awaken",
    subtitle: "Create your account and begin the climb",
  },
  forgot: {
    title: "Reset Credentials",
    subtitle: "We'll send a verification code to your email",
  },
  reset: {
    title: "Set New Password",
    subtitle: "Enter the code from your email and choose a new password",
  },
};

function resolveRedirectAfterAuth(
  returnTo: string | null,
  fallback = "/dashboard",
) {
  if (returnTo?.startsWith("/") && !returnTo.startsWith("//")) {
    return returnTo;
  }
  return fallback;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Auth({ redirectAfterAuth }: AuthProps = {}) {
  const { isLoading: authLoading, isAuthenticated } = useAuth();
  const { signIn } = useAuthActions();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = resolveRedirectAfterAuth(
    searchParams.get("returnTo"),
    redirectAfterAuth,
  );

  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [code, setCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate(redirect, { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate, redirect]);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setNotice(null);
    setPassword("");
    setConfirmPassword("");
    setCode("");
  };

  const validate = (): string | null => {
    if (!EMAIL_RE.test(email.trim())) return "Enter a valid email address.";
    if (mode === "signin") {
      if (!password) return "Enter your password.";
      return null;
    }
    if (mode === "signup") {
      if (password.length < 8)
        return "Password must be at least 8 characters.";
      if (password !== confirmPassword)
        return "Passwords do not match.";
      return null;
    }
    if (mode === "reset") {
      if (code.trim().length < 4) return "Enter the verification code.";
      if (password.length < 8)
        return "Password must be at least 8 characters.";
      if (password !== confirmPassword)
        return "Passwords do not match.";
      return null;
    }
    return null;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setIsLoading(true);
    setError(null);
    setNotice(null);
    const trimmedEmail = email.trim();

    try {
      if (mode === "signin") {
        await signIn("password", {
          flow: "signIn",
          email: trimmedEmail,
          password,
        });
        navigate(redirect, { replace: true });
      } else if (mode === "signup") {
        await signIn("password", {
          flow: "signUp",
          email: trimmedEmail,
          password,
        });
        navigate(redirect, { replace: true });
      } else if (mode === "forgot") {
        await signIn("password", { flow: "reset", email: trimmedEmail });
        switchMode("reset");
        setNotice(`Verification code sent to ${trimmedEmail}.`);
      } else if (mode === "reset") {
        await signIn("password", {
          flow: "reset-verification",
          email: trimmedEmail,
          code: code.trim(),
          newPassword: password,
        });
        navigate(redirect, { replace: true });
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong. Try again.";
      setError(
        /invalid|incorrect|credentials/i.test(message)
          ? "Invalid email or password."
          : message,
      );
      setIsLoading(false);
      return;
    }
    setIsLoading(false);
  };

  const handleGuestLogin = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await signIn("anonymous");
      navigate(redirect, { replace: true });
    } catch (err) {
      console.error("Guest login error:", err);
      setError("Failed to sign in as guest. Please try again.");
      setIsLoading(false);
    }
  };

  const title = MODE_TITLES[mode];

  return (
    <div className="system-grid relative flex min-h-screen flex-col">
      <div
        aria-hidden="true"
        className="aura-gold pointer-events-none absolute -top-40 left-1/2 size-[36rem] -translate-x-1/2"
      />

      <header className="relative z-10 mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <AscensionMark className="size-8" />
          <span className="font-display text-base font-bold tracking-[0.28em] text-gold-gradient">
            ASCENSION
          </span>
        </button>
      </header>

      <div className="relative z-10 flex flex-1 items-center justify-center px-4 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="panel panel-glow w-full max-w-sm rounded-xl p-6 sm:p-8"
        >
          {mode === "reset" || mode === "forgot" ? (
            <button
              type="button"
              onClick={() => switchMode("signin")}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" />
              Back to sign in
            </button>
          ) : null}

          <div className={cn("text-center", (mode === "reset" || mode === "forgot") && "mt-3")}>
            <div className="mx-auto flex size-12 items-center justify-center rounded-xl border border-[#d4af37]/30 bg-[#d4af37]/10 text-[#e8c95c]">
              <Lock className="size-5" strokeWidth={1.8} />
            </div>
            <h1 className="font-display mt-4 text-xl font-bold tracking-[0.1em]">
              {title.title}
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">{title.subtitle}</p>
          </div>

          {/* Sign in / Sign up switch */}
          {(mode === "signin" || mode === "signup") && (
            <div className="mt-5 grid grid-cols-2 gap-1 rounded-lg border border-border bg-secondary/50 p-1" role="tablist">
              {(["signin", "signup"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => switchMode(m)}
                  className={cn(
                    "rounded-md py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                    mode === m
                      ? "bg-[#d4af37] text-black"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {m === "signin" ? "Sign In" : "Sign Up"}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            {mode !== "reset" && (
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute top-3 left-3 size-4 text-muted-foreground" aria-hidden="true" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="hunter@ascension.app"
                    className="pl-9"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLoading}
                    required
                  />
                </div>
              </div>
            )}

            {mode === "reset" && (
              <div className="space-y-1.5">
                <Label htmlFor="code">Verification code</Label>
                <Input
                  id="code"
                  name="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="6-digit code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  disabled={isLoading}
                  required
                />
              </div>
            )}

            {(mode === "signin" || mode === "signup" || mode === "reset") && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">
                    {mode === "reset" ? "New password" : "Password"}
                  </Label>
                  {mode === "signin" && (
                    <button
                      type="button"
                      onClick={() => switchMode("forgot")}
                      className="text-xs text-[#d4af37] transition-colors hover:text-[#e8c95c]"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      mode === "signin" ? "current-password" : "new-password"
                    }
                    placeholder="••••••••"
                    className="pr-10"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute top-2.5 right-3 text-muted-foreground transition-colors hover:text-foreground"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                {mode === "signin" && null}
              </div>
            )}

            {(mode === "signup" || mode === "reset") && (
              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword">Confirm password</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="••••••••"
                    className="pr-10"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={isLoading}
                    required
                  />
                </div>
              </div>
            )}

            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-1.5 text-sm text-[#f0705f]"
                  role="alert"
                >
                  <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                  {error}
                </motion.p>
              )}
              {notice && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="text-sm text-emerald-300"
                  role="status"
                >
                  {notice}
                </motion.p>
              )}
            </AnimatePresence>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  {mode === "signin" && "Entering..."}
                  {mode === "signup" && "Awakening..."}
                  {mode === "forgot" && "Sending code..."}
                  {mode === "reset" && "Confirming..."}
                </>
              ) : (
                <>
                  {mode === "signin" && "Sign In"}
                  {mode === "signup" && "Create Account"}
                  {mode === "forgot" && "Send Verification Code"}
                  {mode === "reset" && "Reset Password"}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </>
              )}
            </Button>
          </form>

          {(mode === "signin" || mode === "signup") && (
            <>
              <div className="relative mt-5">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-transparent px-2 text-xs text-muted-foreground uppercase backdrop-blur-sm">
                    Or
                  </span>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                className="mt-4 w-full"
                onClick={handleGuestLogin}
                disabled={isLoading}
              >
                <UserX className="size-4" aria-hidden="true" />
                Continue as Guest
              </Button>
            </>
          )}

          {mode === "reset" && (
            <p className="mt-4 text-center text-xs text-muted-foreground">
              Didn't receive a code?{" "}
              <button
                type="button"
                onClick={() => switchMode("forgot")}
                className="text-[#d4af37] transition-colors hover:text-[#e8c95c]"
              >
                Send again
              </button>
            </p>
          )}
        </motion.div>
      </div>
    </div>
  );
}

export default function AuthPage(props: AuthProps) {
  return <Auth {...props} />;
}
