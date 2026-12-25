'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { useForm } from 'react-hook-form';
import { LogIn } from 'lucide-react';
import { loginAction } from '@/app/actions/auth';
import { Button, Card, Input } from '@/components/ui/primitives';
import { loginSchema, type LoginInput } from '@/lib/validations/auth';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(data: LoginInput) {
    setServerError(null);
    const res = await loginAction(data);
    if (res.error) {
      setServerError(res.error);
      return;
    }
    router.push(redirectTo);
    router.refresh();
  }

  function fillDemo(email: string) {
    setValue('email', email);
    setValue('password', 'KieeraDemo123!');
  }

  return (
    <Card className="w-full max-w-md p-6 sm:p-8">
      <div className="text-center">
        <h1 className="text-2xl font-extrabold text-slate-950">
          Masuk ke KieeraFest
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Kelola tiket atau event konferensimu
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Email
          </label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="nama@email.com"
            {...register('email')}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Password
          </label>
          <Input
            id="login-password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            {...register('password')}
          />
          {errors.password && (
            <p className="mt-1 text-xs text-rose-600">
              {errors.password.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isSubmitting}
        >
          <LogIn className="h-4 w-4" />
          {isSubmitting ? 'Memproses...' : 'Masuk'}
        </Button>
      </form>

      {/* Quick Demo Fill */}
      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
        <p className="text-xs font-semibold text-slate-600">
          Akun Demo Cepat (Password: KieeraDemo123!):
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fillDemo('peserta01@example.com')}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-700 cursor-pointer"
          >
            Demo Peserta
          </button>
          <button
            type="button"
            onClick={() => fillDemo('organizer1@kieerafest.id')}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-700 cursor-pointer"
          >
            Demo Panitia
          </button>
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-slate-600">
        Belum punya akun?{' '}
        <Link
          href="/register"
          className="font-semibold text-indigo-600 hover:underline"
        >
          Daftar sekarang
        </Link>
      </p>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4 py-12">
      <Suspense fallback={<div className="text-sm text-slate-500">Memuat...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
