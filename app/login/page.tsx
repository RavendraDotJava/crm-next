'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { BarChart3, Shield, Zap } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('alex@example.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        credentials: 'include',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(typeof data.error === 'string' ? data.error : 'Login failed');
        setLoading(false);
        return;
      }
      const from = searchParams.get('from') || '/dashboard';
      router.push(from.startsWith('/') ? from : '/dashboard');
      router.refresh();
    } catch {
      setError('Network error');
    }
    setLoading(false);
  }

  return (
    <div className="grid min-h-screen w-full lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-accent p-12 text-primary-foreground lg:flex">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 top-1/4 size-[28rem] rounded-full bg-white/10 blur-3xl motion-safe:animate-crm-pulse-soft"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -left-16 size-[22rem] rounded-full bg-black/10 blur-2xl"
        />
        <div className="relative z-10 motion-safe:animate-crm-fade-up">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-white/15 text-lg font-bold shadow-lg backdrop-blur-sm ring-1 ring-white/20">
              PC
            </div>
            <div>
              <p className="text-lg font-semibold tracking-tight">Precision Curator</p>
              <p className="text-sm text-primary-foreground/80">Sales workspace</p>
            </div>
          </div>
        </div>
        <div className="relative z-10 space-y-8 motion-safe:animate-crm-fade-up motion-safe:[animation-delay:120ms]">
          <h2 className="max-w-md text-3xl font-semibold leading-tight tracking-tight text-balance">
            Close faster with a CRM that stays out of your way.
          </h2>
          <ul className="space-y-4 text-sm text-primary-foreground/90">
            <li className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-white/10 backdrop-blur-sm">
                <BarChart3 className="size-4" />
              </span>
              Pipeline and activity in one place
            </li>
            <li className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-white/10 backdrop-blur-sm">
                <Shield className="size-4" />
              </span>
              Role-based access for your team
            </li>
            <li className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-white/10 backdrop-blur-sm">
                <Zap className="size-4" />
              </span>
              Built for quick demos and daily use
            </li>
          </ul>
        </div>
        <p className="relative z-10 text-xs text-primary-foreground/60">
          Demo data only — not for production secrets.
        </p>
      </div>

      <div className="flex flex-col items-center justify-center p-6 sm:p-10">
        <Card className="motion-safe:animate-crm-scale-in w-full max-w-md border-border/60 bg-card/80 p-8 shadow-xl shadow-black/[0.06] ring-1 ring-black/[0.04] backdrop-blur-sm dark:shadow-black/30 dark:ring-white/[0.06] sm:p-10">
          <div className="mb-8 text-center lg:hidden">
            <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-lg font-bold text-primary-foreground shadow-lg">
              PC
            </div>
          </div>
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Sign in</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Demo password for all accounts:{' '}
              <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                Demo123!
              </span>
            </p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error ? (
              <p
                role="alert"
                className="motion-safe:animate-crm-fade-in rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                {error}
              </p>
            ) : null}
            <div className="space-y-2">
              <label htmlFor="login-email" className="text-sm font-medium text-foreground">
                Email
              </label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-11 rounded-xl border-border/60 transition-shadow focus-visible:ring-primary/20"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="login-password" className="text-sm font-medium text-foreground">
                Password
              </label>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="Demo123!"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-11 rounded-xl border-border/60 transition-shadow focus-visible:ring-primary/20"
              />
            </div>
            <Button
              type="submit"
              className="h-11 w-full rounded-xl text-base font-medium shadow-md shadow-primary/15 transition-all hover:shadow-lg hover:shadow-primary/20"
              disabled={loading}
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
          <p className="mt-8 text-center text-xs leading-relaxed text-muted-foreground">
            Try{' '}
            <span className="text-foreground/80">admin@example.com</span>,{' '}
            <span className="text-foreground/80">manager@example.com</span>,{' '}
            <span className="text-foreground/80">alex@example.com</span>, or{' '}
            <span className="text-foreground/80">viewer@example.com</span>
          </p>
        </Card>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <p className="animate-crm-pulse-soft text-muted-foreground">Loading…</p>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
