import React, { useState, useCallback, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { sellerAuthService } from '../api/adminService';
import type { RegisterFormData } from '../types/admin';

/* ═══════════════════════════════════════════════════════════════════════
   Inline SVG Icons
   ═══════════════════════════════════════════════════════════════════════ */

const BackArrowIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 12H5" />
    <polyline points="12 19 5 12 12 5" />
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

const ShopIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const CameraIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
);

const ChevronDownIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const ArrowRightIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const CheckCircleIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2
             15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
  </svg>
);

const InfoIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48
             10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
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

/* ═══════════════════════════════════════════════════════════════════════
   Constants
   ═══════════════════════════════════════════════════════════════════════ */

const PLACE_CATEGORIES = [
  { value: '', label: 'Chọn danh mục' },
  { value: 'street_food', label: 'Ẩm thực đường phố' },
  { value: 'rice_noodles', label: 'Cơm / Bún / Phở' },
  { value: 'seafood', label: 'Hải sản' },
  { value: 'bbq_hotpot', label: 'Nướng / Lẩu' },
  { value: 'drinks_desserts', label: 'Nước uống / Tráng miệng' },
  { value: 'vegetarian', label: 'Chay' },
  { value: 'bakery', label: 'Bánh / Kem' },
  { value: 'other', label: 'Khác' },
];

/** Password strength scoring */
function getPasswordStrength(pw: string): { level: 0 | 1 | 2 | 3; label: string; color: string } {
  if (pw.length === 0) return { level: 0, label: '', color: '' };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;

  if (score <= 1) return { level: 1, label: 'Yếu — nên thêm số và ký tự đặc biệt.', color: 'bg-red-400' };
  if (score <= 2) return { level: 2, label: 'Trung bình — hãy thêm ký tự đặc biệt.', color: 'bg-amber-400' };
  return { level: 3, label: 'Mạnh — mật khẩu tốt!', color: 'bg-green-500' };
}

/* ═══════════════════════════════════════════════════════════════════════
   Progress Bar
   ═══════════════════════════════════════════════════════════════════════ */

const ProgressBar: React.FC<{ step: 1 | 2 }> = ({ step }) => (
  <div className="w-full h-1.5 bg-orange-100 rounded-full overflow-hidden">
    <div
      className="h-full bg-gradient-to-r from-[#FE6A34] to-[#FF8F65] rounded-full transition-all duration-500 ease-out"
      style={{ width: step === 1 ? '50%' : '100%' }}
    />
  </div>
);

/* ═══════════════════════════════════════════════════════════════════════
   Step 1 — Owner Information
   ═══════════════════════════════════════════════════════════════════════ */

interface Step1Props {
  formData: RegisterFormData;
  onChange: (patch: Partial<RegisterFormData>) => void;
  onNext: () => void;
  fieldErrors: Partial<Record<keyof RegisterFormData, string>>;
}

const Step1Owner: React.FC<Step1Props> = ({ formData, onChange, onNext, fieldErrors }) => {
  const [showPassword, setShowPassword] = useState(false);
  const pwStrength = getPasswordStrength(formData.password);

  return (
    <div className="animate-fade-in-up">
      {/* Title section */}
      <div className="mb-7">
        <h2 className="text-[1.7rem] leading-tight font-extrabold text-gray-900">
          Thông tin Chủ quán
        </h2>
        <p className="text-sm text-gray-500 mt-2 leading-relaxed">
          Cho chúng tôi biết về bạn — người đứng sau thương hiệu. Thông tin này sẽ được dùng để tạo hồ sơ quản trị.
        </p>
      </div>

      <div className="space-y-5">
        {/* Full Name */}
        <div>
          <label htmlFor="reg-fullname" className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
            Họ và Tên
          </label>
          <input
            id="reg-fullname"
            type="text"
            value={formData.fullName}
            onChange={e => onChange({ fullName: e.target.value })}
            className={`w-full rounded-xl border-0 bg-orange-50/60 px-4 py-3.5 text-sm text-gray-900
                       placeholder:text-gray-400/70 focus:outline-none focus:ring-2 focus:ring-[#FE6A34]/40
                       transition-all ${fieldErrors.fullName ? 'ring-2 ring-red-400' : ''}`}
            placeholder="ví dụ: Nguyễn Văn A"
            autoComplete="name"
          />
          {fieldErrors.fullName && (
            <p className="text-xs text-red-500 mt-1.5">{fieldErrors.fullName}</p>
          )}
        </div>

        {/* Phone Number */}
        <div>
          <label htmlFor="reg-phone" className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
            Số Điện Thoại
          </label>
          <div className="relative flex items-center">
            <span className="absolute left-0 flex items-center pl-4 text-sm font-semibold text-gray-500 pointer-events-none">
              +84
            </span>
            <span className="absolute left-12 top-1/2 -translate-y-1/2 h-5 w-px bg-gray-300" />
            <input
              id="reg-phone"
              type="tel"
              inputMode="tel"
              value={formData.phone}
              onChange={e => onChange({ phone: e.target.value })}
              className={`w-full rounded-xl border-0 bg-orange-50/60 pl-16 pr-12 py-3.5 text-sm text-gray-900
                         placeholder:text-gray-400/70 focus:outline-none focus:ring-2 focus:ring-[#FE6A34]/40
                         transition-all ${fieldErrors.phone ? 'ring-2 ring-red-400' : ''}`}
              placeholder="(09x) xxx-xxxx"
              autoComplete="tel"
            />
            {formData.phone.length >= 9 && !fieldErrors.phone && (
              <span className="absolute right-3 flex items-center">
                <CheckCircleIcon className="h-5 w-5 text-purple-500" />
              </span>
            )}
          </div>
          {formData.phone.length >= 9 && !fieldErrors.phone && (
            <p className="flex items-center gap-1 text-xs text-green-600 mt-1.5 font-medium">
              <CheckCircleIcon className="h-3.5 w-3.5" />
              Đã xác minh cho đăng nhập bảo mật
            </p>
          )}
          {fieldErrors.phone && (
            <p className="text-xs text-red-500 mt-1.5">{fieldErrors.phone}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="reg-email" className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
            Địa Chỉ Email
          </label>
          <div className="relative">
            <input
              id="reg-email"
              type="email"
              value={formData.email}
              onChange={e => onChange({ email: e.target.value })}
              className={`w-full rounded-xl border-0 bg-orange-50/60 px-4 py-3.5 text-sm text-gray-900
                         placeholder:text-gray-400/70 focus:outline-none focus:ring-2 focus:ring-[#FE6A34]/40
                         transition-all ${fieldErrors.email ? 'ring-2 ring-red-400' : ''}`}
              placeholder="email@example.com"
              autoComplete="email"
            />
          </div>
          {fieldErrors.email && (
            <p className="text-xs text-red-500 mt-1.5">{fieldErrors.email}</p>
          )}
        </div>

        {/* Create Password */}
        <div>
          <label htmlFor="reg-password" className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
            Tạo Mật Khẩu
          </label>
          <div className="relative">
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={e => onChange({ password: e.target.value })}
              className={`w-full rounded-xl border-0 bg-orange-50/60 px-4 pr-12 py-3.5 text-sm text-gray-900
                         placeholder:text-gray-400/70 focus:outline-none focus:ring-2 focus:ring-[#FE6A34]/40
                         transition-all ${fieldErrors.password ? 'ring-2 ring-red-400' : ''}`}
              placeholder="••••••••"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(v => !v)}
              className="absolute inset-y-0 right-0 flex items-center pr-3.5
                         text-gray-400 hover:text-gray-600 transition-colors"
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            >
              {showPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
            </button>
          </div>

          {/* Password strength meter */}
          {formData.password.length > 0 && (
            <div className="mt-2.5">
              <div className="flex gap-1.5">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex-1 h-1 rounded-full bg-gray-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        i <= pwStrength.level ? pwStrength.color : 'bg-transparent'
                      }`}
                      style={{ width: i <= pwStrength.level ? '100%' : '0%' }}
                    />
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-1">{pwStrength.label}</p>
            </div>
          )}
          {fieldErrors.password && (
            <p className="text-xs text-red-500 mt-1.5">{fieldErrors.password}</p>
          )}
        </div>
      </div>

      {/* Next button */}
      <button
        type="button"
        onClick={onNext}
        className="w-full mt-8 flex items-center justify-center gap-2.5
                   bg-gradient-to-r from-[#FE6A34] to-[#e8854e]
                   hover:from-[#e85e2d] hover:to-[#d47640]
                   active:scale-[0.98]
                   text-white font-bold rounded-2xl px-6 py-4 text-base
                   shadow-lg shadow-orange-300/40
                   transition-all duration-200"
      >
        <span>Tiếp tục: Thông tin Quán</span>
        <ArrowRightIcon className="h-5 w-5" />
      </button>

      {/* Terms */}
      <p className="text-center text-xs text-gray-400 mt-5 leading-relaxed">
        Bằng cách nhấn "Tiếp tục", bạn đồng ý với{' '}
        <span className="text-[#FE6A34] font-semibold">Điều khoản Dịch vụ</span>
        {' '}và{' '}
        <span className="text-[#FE6A34] font-semibold">Chính sách Bảo mật</span>.
      </p>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════
   Step 2 — Shop Information
   ═══════════════════════════════════════════════════════════════════════ */

interface Step2Props {
  formData: RegisterFormData;
  onChange: (patch: Partial<RegisterFormData>) => void;
  onSubmit: () => void;
  submitting: boolean;
  error: string;
  fieldErrors: Partial<Record<keyof RegisterFormData, string>>;
}

const Step2Place: React.FC<Step2Props> = ({
  formData, onChange, onSubmit, submitting, error, fieldErrors,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleImagePick = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onChange({ coverImage: file });
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  }, [onChange]);

  const handleRemoveImage = useCallback(() => {
    onChange({ coverImage: null });
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [onChange]);

  return (
    <div className="animate-fade-in-up">
      {/* Title section */}
      <div className="mb-7">
        <h2 className="text-[1.7rem] leading-tight font-extrabold text-gray-900">
          Thiết lập gian hàng<br />số của bạn
        </h2>
        <p className="text-sm text-gray-500 mt-2 leading-relaxed">
          Cung cấp thông tin cửa hàng để khách hàng khám phá các món ăn độc đáo của bạn.
        </p>
      </div>

      {/* Error banner */}
      {error && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700
                        text-sm rounded-xl px-4 py-3 mb-5" role="alert">
          <span className="shrink-0 mt-0.5">⚠️</span>
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-5">
        {/* Place Name */}
        <div>
          <label htmlFor="reg-placename" className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
            Tên Cửa Hàng
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
              <ShopIcon className="h-5 w-5 text-gray-400" />
            </span>
            <input
              id="reg-placename"
              type="text"
              value={formData.placeName}
              onChange={e => onChange({ placeName: e.target.value })}
              className={`w-full rounded-xl border-0 bg-orange-50/60 pl-11 pr-4 py-3.5 text-sm text-gray-900
                         placeholder:text-gray-400/70 focus:outline-none focus:ring-2 focus:ring-[#FE6A34]/40
                         transition-all ${fieldErrors.placeName ? 'ring-2 ring-red-400' : ''}`}
              placeholder="ví dụ: Ốc Hương Vĩnh Khánh"
              autoComplete="organization"
            />
          </div>
          {fieldErrors.placeName && (
            <p className="text-xs text-red-500 mt-1.5">{fieldErrors.placeName}</p>
          )}
        </div>

        {/* Category */}
        <div>
          <label htmlFor="reg-category" className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
            Danh Mục Chính
          </label>
          <div className="relative">
            <select
              id="reg-category"
              value={formData.category}
              onChange={e => onChange({ category: e.target.value })}
              className={`w-full appearance-none rounded-xl border-0 bg-orange-50/60 px-4 py-3.5 text-sm
                         text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#FE6A34]/40
                         transition-all cursor-pointer ${!formData.category ? 'text-gray-400/70' : ''}
                         ${fieldErrors.category ? 'ring-2 ring-red-400' : ''}`}
            >
              {PLACE_CATEGORIES.map(cat => (
                <option key={cat.value} value={cat.value} disabled={cat.value === ''}>
                  {cat.label}
                </option>
              ))}
            </select>
            <span className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none">
              <ChevronDownIcon className="h-5 w-5 text-gray-400" />
            </span>
          </div>
          {fieldErrors.category && (
            <p className="text-xs text-red-500 mt-1.5">{fieldErrors.category}</p>
          )}
        </div>

        {/* Cover Photo Upload */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
            Ảnh Bìa Cửa Hàng
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImagePick}
            className="sr-only"
            id="reg-cover-upload"
          />

          {previewUrl ? (
            <div className="relative rounded-2xl overflow-hidden border-2 border-dashed border-orange-200 bg-orange-50/40">
              <img
                src={previewUrl}
                alt="Shop cover preview"
                className="w-full h-44 object-cover"
              />
              <button
                type="button"
                onClick={handleRemoveImage}
                className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white
                           rounded-full h-7 w-7 flex items-center justify-center text-xs
                           transition-colors"
                aria-label="Xóa ảnh"
              >
                ✕
              </button>
            </div>
          ) : (
            <label
              htmlFor="reg-cover-upload"
              className="flex flex-col items-center justify-center gap-3 cursor-pointer
                         rounded-2xl border-2 border-dashed border-orange-200 bg-orange-50/30
                         hover:bg-orange-50/60 py-10 transition-colors"
            >
              <div className="h-14 w-14 rounded-full bg-white shadow-sm flex items-center justify-center">
                <CameraIcon className="h-6 w-6 text-[#FE6A34]/70" />
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-gray-700">Tải lên Ảnh Bìa</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Khuyến nghị ảnh ngang chất lượng cao (16:9)
                </p>
              </div>
            </label>
          )}
        </div>
      </div>

      {/* Info note */}
      <div className="flex items-start gap-2.5 bg-orange-50/60 rounded-xl px-4 py-3 mt-6">
        <InfoIcon className="h-5 w-5 text-[#FE6A34] shrink-0 mt-0.5" />
        <p className="text-xs text-gray-600 leading-relaxed">
          Bằng cách tiếp tục, bạn đồng ý với Thỏa thuận Đối tác Bán hàng.
          Thông tin cửa hàng sẽ được xét duyệt trong vòng 24 giờ.
        </p>
      </div>

      {/* Submit button */}
      <button
        type="button"
        onClick={onSubmit}
        disabled={submitting}
        className="w-full mt-6 flex items-center justify-center gap-2.5
                   bg-gradient-to-r from-[#FE6A34] to-[#e8854e]
                   hover:from-[#e85e2d] hover:to-[#d47640]
                   active:scale-[0.98]
                   disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100
                   text-white font-bold rounded-2xl px-6 py-4 text-base
                   shadow-lg shadow-orange-300/40
                   transition-all duration-200"
      >
        {submitting ? (
          <>
            <SpinnerIcon className="h-5 w-5 animate-spin" />
            <span>Đang xử lý...</span>
          </>
        ) : (
          <>
            <span>Tạo Gian Hàng</span>
            <ArrowRightIcon className="h-5 w-5" />
          </>
        )}
      </button>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════
   Main — Register Page (Wizard)
   ═══════════════════════════════════════════════════════════════════════ */

const INITIAL_FORM: RegisterFormData = {
  fullName: '',
  phone: '',
  email: '',
  password: '',
  placeName: '',
  category: '',
  coverImage: null,
};

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [formData, setFormData] = useState<RegisterFormData>(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof RegisterFormData, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = useCallback((patch: Partial<RegisterFormData>) => {
    setFormData(prev => ({ ...prev, ...patch }));
    // Clear field errors for patched keys
    setFieldErrors(prev => {
      const next = { ...prev };
      for (const key of Object.keys(patch) as (keyof RegisterFormData)[]) {
        delete next[key];
      }
      return next;
    });
  }, []);

  /* ── Step 1 validation ── */
  const validateStep1 = useCallback((): boolean => {
    const errors: Partial<Record<keyof RegisterFormData, string>> = {};

    if (!formData.fullName.trim()) errors.fullName = 'Vui lòng nhập họ và tên.';
    if (!formData.phone.trim()) {
      errors.phone = 'Vui lòng nhập số điện thoại.';
    } else if (!/^[0-9]{9,11}$/.test(formData.phone.replace(/\D/g, ''))) {
      errors.phone = 'Số điện thoại không hợp lệ.';
    }
    if (!formData.email.trim()) {
      errors.email = 'Vui lòng nhập email.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Địa chỉ email không hợp lệ.';
    }
    if (!formData.password) {
      errors.password = 'Vui lòng tạo mật khẩu.';
    } else if (formData.password.length < 6) {
      errors.password = 'Mật khẩu phải có ít nhất 6 ký tự.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData]);

  /* ── Step 2 validation ── */
  const validateStep2 = useCallback((): boolean => {
    const errors: Partial<Record<keyof RegisterFormData, string>> = {};

    if (!formData.placeName.trim()) errors.placeName = 'Vui lòng nhập tên cửa hàng.';
    if (!formData.category) errors.category = 'Vui lòng chọn danh mục.';

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData]);

  /* ── Step navigation ── */
  const handleNextStep = useCallback(() => {
    if (validateStep1()) {
      setStep(2);
      setFieldErrors({});
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [validateStep1]);

  const handleBackStep = useCallback(() => {
    setStep(1);
    setError('');
    setFieldErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  /* ── Final submit ── */
  const handleSubmit = useCallback(async () => {
    if (!validateStep2()) return;

    setError('');
    setSubmitting(true);

    try {
      await sellerAuthService.register(formData);
      // On success → redirect to login with a success flag
      navigate('/login', { replace: true, state: { registered: true } });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string; message?: string } } })?.response?.data?.error ??
        (err as { response?: { data?: { error?: string; message?: string } } })?.response?.data?.message ??
        'Đăng ký thất bại. Vui lòng thử lại.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  }, [formData, validateStep2, navigate]);

  return (
    <div className="min-h-dvh bg-gradient-to-br from-orange-100/80 via-rose-50 to-amber-50">
      {/* ── Sticky Header ── */}
      <header className="sticky top-0 z-20 bg-gradient-to-br from-orange-100/90 via-rose-50/90 to-amber-50/90
                         backdrop-blur-lg border-b border-orange-100/50">
        <div className="max-w-md mx-auto flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            {step === 2 ? (
              <button
                type="button"
                onClick={handleBackStep}
                className="flex items-center justify-center h-9 w-9 -ml-1
                           rounded-full hover:bg-orange-100 transition-colors"
                aria-label="Quay lại"
              >
                <BackArrowIcon className="h-5 w-5 text-gray-700" />
              </button>
            ) : (
              <Link
                to="/login"
                className="flex items-center justify-center h-9 w-9 -ml-1
                           rounded-full hover:bg-orange-100 transition-colors"
                aria-label="Quay lại đăng nhập"
              >
                <BackArrowIcon className="h-5 w-5 text-gray-700" />
              </Link>
            )}
            <h1 className="text-base font-bold text-gray-800">
              Đối Tác Bán Hàng
            </h1>
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#FE6A34]">
            Bước {step} / 2
          </span>
        </div>

        {/* Progress bar */}
        <div className="max-w-md mx-auto px-4 pb-3">
          <ProgressBar step={step} />
        </div>
      </header>

      {/* ── Body ── */}
      <main className="max-w-md mx-auto px-5 pt-7 pb-10">
        {step === 1 ? (
          <Step1Owner
            formData={formData}
            onChange={handleChange}
            onNext={handleNextStep}
            fieldErrors={fieldErrors}
          />
        ) : (
          <Step2Place
            formData={formData}
            onChange={handleChange}
            onSubmit={handleSubmit}
            submitting={submitting}
            error={error}
            fieldErrors={fieldErrors}
          />
        )}

        {/* Footer link */}
        <p className="text-center text-sm text-gray-500 mt-8">
          Đã có tài khoản?{' '}
          <Link to="/login" className="font-bold text-[#FE6A34] hover:text-orange-700 transition-colors">
            Đăng nhập
          </Link>
        </p>
      </main>
    </div>
  );
};

export default RegisterPage;
