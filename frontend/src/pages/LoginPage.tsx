import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { AuthShell } from '../components/layout/AuthShell';
import { TextField } from '../components/common/Field';
import { Button } from '../components/common/Button';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../services/api';

const schema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});
type FormValues = z.infer<typeof schema>;

export function LoginPage() {
  const { login, status, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;
  const [serverError, setServerError] = useState<string | null>(null);
  const [show, setShow] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  // Also covers the moment right after login() succeeds, when status flips before onSubmit navigates.
  if (status === 'authenticated')
    return <Navigate to={from ?? (isAdmin ? '/admin' : '/events')} replace />;

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      const user = await login(values);
      toast.success(`Welcome back, ${user.fullName.split(' ')[0]}.`);
      navigate(from ?? (user.role === 'ADMIN' ? '/admin' : '/events'), { replace: true });
    } catch (e) {
      setServerError(getErrorMessage(e));
    }
  });

  return (
    <AuthShell title="Sign in" subtitle="Welcome back. Your tickets are waiting.">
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
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <div className="relative">
          <TextField
            label="Password"
            type={show ? 'text' : 'password'}
            autoComplete="current-password"
            error={errors.password?.message}
            className="pr-12"
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? 'Hide password' : 'Show password'}
            aria-pressed={show}
            className={`absolute right-1 grid size-9 place-items-center text-mute hover:text-fg ${errors.password ? 'top-[1.55rem]' : 'top-[1.55rem]'}`}
          >
            {show ? (
              <EyeOff className="size-4" aria-hidden />
            ) : (
              <Eye className="size-4" aria-hidden />
            )}
          </button>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Sign in
        </Button>
        <p className="text-center text-sm text-dim">
          New to EVENTORA?{' '}
          <Link
            to="/register"
            className="font-medium text-fg underline underline-offset-4 hover:text-accent"
          >
            Create an account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
