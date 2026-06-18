import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
  });
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { user } = await register(form);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'owner') navigate('/owner');
      else navigate('/stores');
    } catch (err) {
      setError(err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <Layout>
      <div className="max-w-md mx-auto card">
        <h2 className="text-2xl font-semibold mb-4">Create your account</h2>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium">Name</label>
            <input className="input" name="name" value={form.name} onChange={onChange} type="text" required />
          </div>
          <div>
            <label className="text-sm font-medium">Email</label>
            <input className="input" name="email" value={form.email} onChange={onChange} type="email" required />
          </div>
          <div>
            <label className="text-sm font-medium">Password</label>
            <div className="relative">
              <input className="input pr-20" name="password" value={form.password} onChange={onChange} type={show ? 'text' : 'password'} required />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-2 top-2 text-sm text-gray-600">{show ? 'Hide' : 'Show'}</button>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Role</label>
            <select className="input" name="role" value={form.role} onChange={onChange}>
              <option value="user">Normal User</option>
              <option value="owner">Store Owner</option>
            </select>
          </div>
          {error && <p className="error">{error}</p>}
          <button type="submit" className="btn-primary w-full">Register</button>
        </form>
        <p className="mt-4 text-sm">Already have an account? <Link to="/login" className="text-primary font-medium">Login</Link></p>
      </div>
    </Layout>
  );
};

export default RegisterPage;
