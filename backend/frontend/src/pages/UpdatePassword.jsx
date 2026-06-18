import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import Layout from '../components/Layout';

const UpdatePassword = () => {
  const { token } = useAuth();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');

  const handle = async () => {
    setMessage('');
    try {
      await axios.put('http://localhost:5000/api/auth/update-password', { oldPassword, newPassword }, { headers: { Authorization: `Bearer ${token}` } });
      setMessage('Password updated');
      setOldPassword('');
      setNewPassword('');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <Layout>
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-semibold mb-4">Update Password</h1>
        {message && <p className="message">{message}</p>}
        <input className="input" type="password" placeholder="Old password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} />
        <input className="input" type="password" placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
        <button className="btn-primary mt-2" onClick={handle}>Update Password</button>
      </div>
    </Layout>
  );
};

export default UpdatePassword;
