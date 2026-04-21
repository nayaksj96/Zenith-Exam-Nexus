import React, { useState, useEffect } from 'react';
import apiService from '../../services/apiService';
import { UserRole } from '../../utils/constants';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

const AddUserForm = ({ onUserAdded, onCancel }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState(UserRole.STUDENT);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            // Use the admin-specific createUserByAdmin endpoint
            await apiService.createUserByAdmin({ name, email, password, role });
            onUserAdded();
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card className="mb-6 animate-fade-in-up">
            <h2 className="text-2xl font-bold mb-4">Create New User</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input label="Full Name" value={name} onChange={e => setName(e.target.value)} required />
                <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                <Input label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
                <div>
                  <label className="block text-sm font-medium text-medium-text mb-2">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full bg-dark-surface border-2 border-brand-secondary/50 rounded-lg px-4 py-3 text-light-text focus:outline-none focus:ring-2 focus:ring-accent-cyan focus:border-accent-cyan transition-all duration-300"
                  >
                    <option value={UserRole.STUDENT}>Student</option>
                    <option value={UserRole.TEACHER}>Teacher</option>
                  </select>
                </div>
                {error && <p className="text-danger text-sm">{error}</p>}
                <div className="flex gap-4">
                    <Button type="submit" variant="primary" isLoading={isLoading}>Create User</Button>
                    <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
                </div>
            </form>
        </Card>
    );
};


export const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAddingUser, setIsAddingUser] = useState(false);

  const fetchUsers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiService.getAllUsers();
      // Sort users by creation date, newest first
      const sortedUsers = response.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setUsers(sortedUsers);
    } catch (error) {
      console.error("Failed to fetch users:", error);
      setError(error.message);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (userId) => {
      if(window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
          try {
            await apiService.deleteUserByAdmin(userId);
            setUsers(users.filter(u => u._id !== userId));
          } catch(error) {
              console.error("Failed to delete user:", error);
              alert(`Could not delete user: ${error.message}`);
          }
      }
  }
  
  const handleUserAdded = () => {
      setIsAddingUser(false);
      fetchUsers(); // Refresh the list
  }

  if (isLoading && users.length === 0) {
    return <div className="text-center p-10 text-xl font-semibold">Loading Users...</div>;
  }
  
  if (error) {
    return <div className="text-center p-10 text-danger">{error}</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-light-text">User Management</h1>
        {!isAddingUser && (
             <Button onClick={() => setIsAddingUser(true)} variant="primary">+ Add User</Button>
        )}
      </div>

      {isAddingUser && <AddUserForm onUserAdded={handleUserAdded} onCancel={() => setIsAddingUser(false)} />}
      
      <Card className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-brand-secondary/30">
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Role</th>
              <th className="p-4">Joined On</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user._id} className="border-b border-brand-secondary/20 hover:bg-dark-surface transition-colors">
                <td className="p-4 font-semibold">{user.name}</td>
                <td className="p-4 text-medium-text">{user.email}</td>
                <td className="p-4">
                    <span className={`px-2 py-1 text-xs font-bold rounded-full ${user.role === UserRole.ADMIN ? 'bg-danger/20 text-danger' : user.role === UserRole.TEACHER ? 'bg-accent-cyan/20 text-accent-cyan' : 'bg-success/20 text-success'}`}>
                        {user.role.toUpperCase()}
                    </span>
                </td>
                <td className="p-4 text-medium-text">{new Date(user.createdAt).toLocaleDateString()}</td>
                <td className="p-4">
                  <div className="flex gap-2">
                    <Button onClick={() => alert('Edit functionality coming soon!')} variant="secondary" className="py-1 px-3 text-sm">Edit</Button>
                    {user.role !== UserRole.ADMIN && (
                        <Button variant="danger" className="py-1 px-3 text-sm" onClick={() => handleDelete(user._id)}>Delete</Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};