import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Check, Circle } from 'lucide-react';
import { toast } from 'sonner';
import { AuthShell } from '../components/layout/AuthShell';
import { TextField } from '../components/common/Field';
import { Button } from '../components/common/Button';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../services/api';

export const passwordRules = [
  { id: 'len', label: 'At least 8 characters', test: (v: string) => v.length >= 8 },
  { id: 'upper', label: 'One uppercase letter', test: (v: string) => /[A-Z]/.test(v) },
  { id: 'lower', label: 'One lowercase letter', test: (v: string) => /[a-z]/.test(v) },
  { id: 'digit', label: 'One number', test: (v: string) => /[0-9]/.test(v) },
];

const schema = z
  .object({
    fullName: z.string().trim().min(2, 'Enter your full name'),
    email: z.email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(72, 'Password must be at most 72 characters')
      .regex(/[A-Z]/, 'Add an uppercase letter')
      .regex(/[a-z]/, 'Add a lowercase letter')
      .regex(/[0-9]/, 'Add a number'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });
type FormValues = z.infer<typeof schema>;

export function RegisterPage() {
  const { register: signUp, status } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), mode: 'onTouched' });
  const pw = useWatch({ control, name: 'password' }) ?? '';

  if (status === 'authenticated') return <Navigate to={from ?? '/events'} replace />;

  const onSubmit = handleSubmit(async ({ fullName, email, password }) => {
    setServerError(null);
    try {
      const user = await signUp({ fullName, email, password });
      toast.success(`Welcome to EVENTORA, ${user.fullName.split(' ')[0]}.`);
      navigate(from ?? '/events', { replace: true });
    } catch (e) {
      setServerError(getErrorMessage(e));
    }
  });

  return (
    <AuthShell
      title="Create your account"
      subtitle="It takes under a minute. No payment details needed to sign up."
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {serverError && (
          <p
            role="alert"
            className="border border-danger/50 bg-danger/10 px-4 py-3 text-sm text-danger"
          >
            {serverError}
          </p>
        )}
        <TextField
          label="Full name"
          autoComplete="name"
          error={errors.fullName?.message}
          {...register('fullName')}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <ul
          className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm"
          aria-label="Password requirements"
        >
          {passwordRules.map((r) => {
            const ok = r.test(pw);
            return (
              <li
                key={r.id}
                className={`flex items-center gap-2 ${ok ? 'text-success' : 'text-mute'}`}
              >
                {ok ? (
                  <Check className="size-3.5" aria-hidden />
                ) : (
                  <Circle className="size-3.5" aria-hidden />
                )}
                <span>{r.label}</span>
                <span className="sr-only">{ok ? ' (met)' : ' (not met yet)'}</span>
              </li>
            );
          })}
        </ul>
        <TextField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Create account
        </Button>
        <p className="text-center text-sm text-dim">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-fg underline underline-offset-4 hover:text-accent"
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
