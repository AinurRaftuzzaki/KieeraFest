'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { UserPlus } from 'lucide-react';
import { registerAction } from '@/app/actions/auth';
import { Button, Card, Input, Select } from '@/components/ui/primitives';
import { registerSchema, type RegisterInput } from '@/lib/validations/auth';

export default function RegisterPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'participant',
    },
  });

  async function onSubmit(data: RegisterInput) {
    setServerError(null);
    const res = await registerAction(data);
    if (res.error) {
      setServerError(res.error);
      return;
    }
    router.push(data.role === 'organizer' ? '/organizer' : '/events');
    router.refresh();
  }

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md p-6 sm:p-8">
        <div className="text-center">
          <h1 className="text-2xl font-extrabold text-slate-950">
            Buat Akun KieeraFest
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Daftar sebagai peserta event atau panitia penyelenggara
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
              htmlFor="reg-name"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Nama Lengkap
            </label>
            <Input
              id="reg-name"
              placeholder="Contoh: Nadia Larasati"
              {...register('full_name')}
            />
            {errors.full_name && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.full_name.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Email
            </label>
            <Input
              id="reg-email"
              type="email"
              placeholder="nama@email.com"
              {...register('email')}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="reg-role"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Peran Akun
            </label>
            <Select id="reg-role" {...register('role')}>
              <option value="participant">Peserta (Jelajah & Beli Tiket)</option>
              <option value="organizer">Panitia (Buat & Kelola Event)</option>
            </Select>
            {errors.role && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.role.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="reg-org"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Instansi / Komunitas (Opsional)
            </label>
            <Input
              id="reg-org"
              placeholder="Contoh: Studio Aksara / ITB"
              {...register('organization')}
            />
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Password
            </label>
            <Input
              id="reg-password"
              type="password"
              placeholder="Minimal 8 karakter"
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
            <UserPlus className="h-4 w-4" />
            {isSubmitting ? 'Mendaftarkan...' : 'Daftar Akun'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Sudah punya akun?{' '}
          <Link
            href="/login"
            className="font-semibold text-indigo-600 hover:underline"
          >
            Masuk di sini
          </Link>
        </p>
      </Card>
    </div>
  );
}
