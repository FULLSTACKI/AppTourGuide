import React, { useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../api/adminService';

/* ─── Inline SVG Icons ──────────────────────────────────────────────── */

const PhoneIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6
             19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72
             12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2
             2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const LockIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const EyeIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);

const SpinnerIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor"
      d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.963 7.963 0 0 1 4 12H0c0
         3.042 1.135 5.824 3 7.938l3-2.647z" />
  </svg>
);

/* ─── Login Page ────────────────────────────────────────────────────── */

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = phone.trim().length > 0 && password.length > 0 && !submitting;

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError('');
      setSubmitting(true);

      try {
        const res = await authService.login({ username: phone.trim(), password });

        if (res.success && res.accessToken) {
          login(res.accessToken, res.displayName ?? phone, res.role ?? '', res.placeId);
          navigate('/dashboard', { replace: true });
        } else {
          setError(res.message ?? 'Đăng nhập thất bại. Vui lòng thử lại.');
        }
      } catch (err: unknown) {
        const msg =
          (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
          'Lỗi kết nối. Vui lòng kiểm tra mạng và thử lại.';
        setError(msg);
      } finally {
        setSubmitting(false);
      }
    },
    [phone, password, login, navigate],
  );

  return (
    <div className="min-h-dvh flex items-center justify-center bg-gradient-to-br from-orange-100 via-rose-50 to-amber-50 px-4 py-8">
      {/* Card — full-width on mobile, max-w-md on larger screens */}
      <div className="w-full max-w-md animate-fade-in-up">
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl shadow-orange-200/40 p-8 sm:p-10">

          {/* ── Header ── */}
          <div className="text-center mb-8">
            {/* Logo */}
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl
                            bg-gradient-to-br from-[#FE6A34] to-[#FF8F65] shadow-lg shadow-orange-300/50">
              <span className="text-3xl" role="img" aria-label="restaurant">�</span>
            </div>

            <h1 className="text-xl font-bold text-gray-800 tracking-tight">
              Đối Tác Bán Hàng
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Đăng nhập quản lý đơn hàng
            </p>
          </div>

          {/* ── Welcome text ── */}
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-gray-900 leading-tight">
              Chào mừng trở lại! 👋
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Quản lý cửa hàng ẩm thực của bạn ngay bây giờ.
            </p>
          </div>

          {/* ── Error alert ── */}
          {error && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700
                            text-sm rounded-xl px-4 py-3 mb-5 animate-fade-in-up" role="alert">
              <span className="shrink-0 mt-0.5">⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {/* ── Form ── */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Phone */}
            <div>
              <label htmlFor="login-phone" className="block text-sm font-semibold text-gray-700 mb-1.5">
                Số điện thoại
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                  <PhoneIcon className="h-5 w-5 text-gray-400" />
                </span>
                <input
                  id="login-phone"
                  type="tel"
                  inputMode="tel"
                  required
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-orange-50/40
                             pl-11 pr-4 py-3 text-sm text-gray-900 placeholder:text-gray-400
                             focus:outline-none focus:ring-2 focus:ring-[#FE6A34]/40 focus:border-[#FE6A34]
                             transition-colors"
                  placeholder="09xx xxx xxx"
                  autoComplete="tel"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="login-password" className="block text-sm font-semibold text-gray-700 mb-1.5">
                Mật khẩu
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                  <LockIcon className="h-5 w-5 text-gray-400" />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-orange-50/40
                             pl-11 pr-12 py-3 text-sm text-gray-900 placeholder:text-gray-400
                             focus:outline-none focus:ring-2 focus:ring-[#FE6A34]/40 focus:border-[#FE6A34]
                             transition-colors"
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5
                             text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showPassword
                    ? <EyeOffIcon className="h-5 w-5" />
                    : <EyeIcon className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Remember me / Forgot password */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={e => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-[#FE6A34]
                             focus:ring-[#FE6A34]/40 accent-[#FE6A34]"
                />
                <span className="text-gray-600">Ghi nhớ đăng nhập</span>
              </label>
              <Link
                to="/forgot-password"
                className="font-semibold text-[#FE6A34] hover:text-orange-700 transition-colors"
              >
                Quên mật khẩu?
              </Link>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={!canSubmit}
              className="w-full mt-2 flex items-center justify-center gap-2
                         bg-gradient-to-r from-[#FE6A34] to-[#FF8F65]
                         hover:from-[#e85e2d] hover:to-[#fe7a4a]
                         active:scale-[0.98]
                         disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100
                         text-white font-bold rounded-xl px-4 py-3.5 text-base
                         shadow-lg shadow-orange-300/40
                         transition-all duration-200"
            >
              {submitting ? (
                <>
                  <SpinnerIcon className="h-5 w-5 animate-spin" />
                  <span>Đang xử lý...</span>
                </>
              ) : (
                'Đăng Nhập'
              )}
            </button>
          </form>

          {/* ── Footer — Register link ── */}
          <p className="text-center text-sm text-gray-500 mt-8">
            Bạn chưa có tài khoản?{' '}
            <Link
              to="/register"
              className="font-bold text-[#FE6A34] hover:text-orange-700 transition-colors"
            >
              Đăng ký cửa hàng
            </Link>
          </p>
        </div>

        {/* Subtle branding */}
        <p className="text-center text-xs text-gray-400/70 mt-6">
          © {new Date().getFullYear()} Đối Tác Bán Hàng · Powered by AppTourGuide
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
