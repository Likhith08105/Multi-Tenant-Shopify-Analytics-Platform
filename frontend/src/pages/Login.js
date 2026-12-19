import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import LoadingSpinner from '../components/LoadingSpinner';
import AuthLayout from '../components/AuthLayout';
import PasswordField from '../components/PasswordField';

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);

  const errors = {
    email: !formData.email ? 'Email is required' : !emailRe.test(formData.email) ? 'Enter a valid email address' : '',
    password: !formData.password ? 'Password is required' : '',
  };
  const show = (k) => touched[k] && errors[k];

  const handleChange = (e) => setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const handleBlur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    if (errors.email || errors.password) return;
    setLoading(true);
    try {
      const result = await login(formData.email, formData.password);
      if (result.success) {
        toast.success('Login successful!');
        navigate('/dashboard');
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your analytics workspace."
      footer={<>New here? <Link to="/register" className="font-medium text-primary-600 hover:text-primary-700">Create an account</Link></>}
    >
      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="email" className="label">Email address</label>
          <input
            id="email" name="email" type="email" autoComplete="email" required
            value={formData.email} onChange={handleChange} onBlur={handleBlur}
            className={`input ${show('email') ? 'input-error' : ''}`}
            placeholder="you@company.com"
            aria-invalid={!!show('email')}
          />
          {show('email') && <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>}
        </div>
        <PasswordField
          id="password" name="password" label="Password" autoComplete="current-password" required
          value={formData.password} onChange={handleChange} onBlur={handleBlur}
          placeholder="Enter your password" error={show('password')}
        />
        <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
          {loading ? <LoadingSpinner size="small" light /> : 'Sign in'}
        </button>
      </form>
    </AuthLayout>
  );
};

export default Login;
