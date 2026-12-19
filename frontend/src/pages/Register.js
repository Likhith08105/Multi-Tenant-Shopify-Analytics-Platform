import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import LoadingSpinner from '../components/LoadingSpinner';
import AuthLayout from '../components/AuthLayout';
import PasswordField from '../components/PasswordField';

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const strength = (pw) => {
  let s = 0;
  if (pw.length >= 6) s++;
  if (pw.length >= 10) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) s++;
  return s;
};
const strengthMeta = [['bg-slate-200', ''], ['bg-red-400', 'Weak'], ['bg-amber-400', 'Fair'], ['bg-emerald-400', 'Good'], ['bg-emerald-500', 'Strong']];

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '', confirmPassword: '', shopifyStoreName: '', shopifyAccessToken: '' });
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);

  const errors = {
    email: !formData.email ? 'Email is required' : !emailRe.test(formData.email) ? 'Enter a valid email address' : '',
    password: !formData.password ? 'Password is required' : formData.password.length < 6 ? 'Password must be at least 6 characters long' : '',
    confirmPassword: !formData.confirmPassword ? 'Confirm your password' : formData.password !== formData.confirmPassword ? 'Passwords do not match' : '',
    shopifyStoreName: !formData.shopifyStoreName ? 'Store name is required' : '',
  };
  const show = (k) => touched[k] && errors[k];
  const score = strength(formData.password);

  const handleChange = (e) => setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const handleBlur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true, confirmPassword: true, shopifyStoreName: true });
    if (Object.values(errors).some(Boolean)) return;
    setLoading(true);
    try {
      const { confirmPassword, ...registerData } = formData;
      const result = await register(registerData);
      if (result.success) {
        toast.success('Registration successful!');
        navigate('/dashboard');
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your workspace"
      subtitle="Connect a Shopify store and start analysing in minutes."
      footer={<>Already have an account? <Link to="/login" className="font-medium text-primary-600 hover:text-primary-700">Sign in</Link></>}
    >
      <form className="space-y-3" onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="email" className="label">Email address</label>
          <input id="email" name="email" type="email" autoComplete="email" required value={formData.email} onChange={handleChange} onBlur={handleBlur}
            className={`input ${show('email') ? 'input-error' : ''}`} placeholder="you@company.com" aria-invalid={!!show('email')} />
          {show('email') && <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>}
        </div>

        <div>
          <PasswordField id="password" name="password" label="Password" autoComplete="new-password" required value={formData.password}
            onChange={handleChange} onBlur={handleBlur} placeholder="Min. 6 characters" error={show('password')} />
          {formData.password && (
            <div className="mt-2 flex items-center gap-2" aria-live="polite">
              <div className="flex flex-1 gap-1">
                {[1, 2, 3, 4].map((i) => (
                  <span key={i} className={`h-1 flex-1 rounded-full ${i <= score ? strengthMeta[score][0] : 'bg-slate-200'}`} />
                ))}
              </div>
              <span className="w-10 text-right text-xs text-slate-500">{strengthMeta[score][1]}</span>
            </div>
          )}
        </div>

        <PasswordField id="confirmPassword" name="confirmPassword" label="Confirm password" autoComplete="new-password" required
          value={formData.confirmPassword} onChange={handleChange} onBlur={handleBlur} placeholder="Re-enter password" error={show('confirmPassword')} />

        <div>
          <label htmlFor="shopifyStoreName" className="label">Shopify store name</label>
          <div className="flex">
            <input id="shopifyStoreName" name="shopifyStoreName" type="text" required value={formData.shopifyStoreName} onChange={handleChange} onBlur={handleBlur}
              className={`input rounded-r-none ${show('shopifyStoreName') ? 'input-error' : ''}`} placeholder="your-store-name" aria-invalid={!!show('shopifyStoreName')} />
            <span className="inline-flex items-center rounded-r-lg border border-l-0 border-slate-300 bg-slate-50 px-3 text-sm text-slate-500">.myshopify.com</span>
          </div>
          {show('shopifyStoreName') && <p className="mt-1.5 text-xs text-red-600">{errors.shopifyStoreName}</p>}
        </div>

        <PasswordField id="shopifyAccessToken" name="shopifyAccessToken" label="Shopify access token (optional)" autoComplete="off"
          value={formData.shopifyAccessToken} onChange={handleChange} placeholder="shpat_…" hint="You can add or change this later under Store Connections." />

        <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
          {loading ? <LoadingSpinner size="small" light /> : 'Create account'}
        </button>
      </form>
    </AuthLayout>
  );
};

export default Register;
