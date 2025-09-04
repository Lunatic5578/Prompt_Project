import React, { useState } from 'react';
import { User, Star, StarHalf, Search, Plus, Edit, Trash2, Users, Store, BarChart3, LogOut, UserPlus, Key, X } from 'lucide-react';

// Define TypeScript interfaces for type safety
interface UserType {
  id: number;
  name: string;
  email: string;
  role: string;
  address: string;
  password: string;
  storeId?: number;
}

interface StoreType {
  id: number;
  name: string;
  email: string;
  address: string;
  rating: number;
  totalRatings: number;
}

interface RatingType {
  id: number;
  userId: number;
  storeId: number;
  rating: number;
  comment: string;
}

const StoreRatingApp = () => {
  // State management with proper typing
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [view, setView] = useState('login');
  const [stores, setStores] = useState<StoreType[]>([
    { id: 1, name: 'Tech Galaxy', email: 'tech@galaxy.com', address: '123 Tech St, Silicon Valley', rating: 4.2, totalRatings: 45 },
    { id: 2, name: 'BookHaven', email: 'info@bookhaven.com', address: '456 Library Ave, Downtown', rating: 3.8, totalRatings: 32 },
    { id: 3, name: 'FreshMart', email: 'contact@freshmart.com', address: '789 Green Blvd, Suburbs', rating: 4.6, totalRatings: 67 }
  ]);
  const [users, setUsers] = useState<UserType[]>([
    { id: 1, name: 'Admin User', email: 'admin@platform.com', role: 'admin', address: '100 Admin Lane', password: 'admin123' },
    { id: 2, name: 'John Doe', email: 'john@email.com', role: 'user', address: '200 User St', password: 'user123' },
    { id: 3, name: 'Store Manager', email: 'manager@techgalaxy.com', role: 'storeowner', address: '123 Tech St', password: 'store123', storeId: 1 }
  ]);
  const [ratings, setRatings] = useState<RatingType[]>([
    { id: 1, userId: 2, storeId: 1, rating: 4, comment: 'Great service!' },
    { id: 2, userId: 2, storeId: 2, rating: 4, comment: 'Love the book selection' }
  ]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [signupForm, setSignupForm] = useState({ name: '', email: '', address: '', password: '' });
  const [showRatingForms, setShowRatingForms] = useState<Record<number, boolean>>({});
  const [newRatings, setNewRatings] = useState<Record<number, number>>({});
  const [comments, setComments] = useState<Record<number, string>>({});
  const [showAddStoreForm, setShowAddStoreForm] = useState(false);
  const [showAddUserForm, setShowAddUserForm] = useState(false);
  const [newStore, setNewStore] = useState({ name: '', email: '', address: '' });
  const [newUser, setNewUser] = useState({ name: '', email: '', address: '', password: '', role: 'user' });
  const [editingRating, setEditingRating] = useState<RatingType | null>(null);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [changePasswordForm, setChangePasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordError, setPasswordError] = useState('');

  // Authentication
  const handleLogin = () => {
    const user = users.find(u => u.email === loginForm.email && u.password === loginForm.password);
    if (user) {
      setCurrentUser(user);
      setView(user.role === 'admin' ? 'admin-dashboard' : user.role === 'storeowner' ? 'store-dashboard' : 'user-dashboard');
      setLoginForm({ email: '', password: '' });
    } else {
      alert('Invalid credentials!');
    }
  };

  const handleSignup = () => {
    if (signupForm.name.length < 3 || signupForm.name.length > 60) {
      alert('Name must be between 3-60 characters');
      return;
    }
    if (signupForm.address.length > 400) {
      alert('Address must be max 400 characters');
      return;
    }
    if (signupForm.password.length < 6 || signupForm.password.length > 16) {
      alert('Password must be 6-16 characters');
      return;
    }
    
    const newUserObj = {
      id: users.length + 1,
      ...signupForm,
      role: 'user'
    };
    setUsers([...users, newUserObj]);
    alert('Registration successful! Please login.');
    setView('login');
    setSignupForm({ name: '', email: '', address: '', password: '' });
  };

  const logout = () => {
    setCurrentUser(null);
    setView('login');
    setShowChangePassword(false);
  };

  // Change password function
  const handleChangePassword = () => {
    setPasswordError('');
    
    // Validate inputs
    if (!changePasswordForm.currentPassword || !changePasswordForm.newPassword || !changePasswordForm.confirmPassword) {
      setPasswordError('All fields are required');
      return;
    }
    
    if (changePasswordForm.currentPassword !== currentUser?.password) {
      setPasswordError('Current password is incorrect');
      return;
    }
    
    if (changePasswordForm.newPassword.length < 6 || changePasswordForm.newPassword.length > 16) {
      setPasswordError('New password must be 6-16 characters');
      return;
    }
    
    if (changePasswordForm.newPassword !== changePasswordForm.confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }
    
    // Update password
    const updatedUsers = users.map(user => 
      user.id === currentUser?.id 
        ? { ...user, password: changePasswordForm.newPassword }
        : user
    );
    
    setUsers(updatedUsers);
    
    // Update current user if logged in
    if (currentUser) {
      setCurrentUser({ ...currentUser, password: changePasswordForm.newPassword });
    }
    
    alert('Password changed successfully!');
    setShowChangePassword(false);
    setChangePasswordForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
  };

  // Rating system
  const submitRating = (storeId: number, rating: number, comment: string) => {
    if (!currentUser) return;
    
    const newRating = {
      id: ratings.length + 1,
      userId: currentUser.id,
      storeId,
      rating,
      comment
    };
    setRatings([...ratings, newRating]);
    
    // Update store average rating
    const storeRatings = [...ratings, newRating].filter(r => r.storeId === storeId);
    const avgRating = storeRatings.reduce((sum, r) => sum + r.rating, 0) / storeRatings.length;
    
    setStores(stores.map(s => 
      s.id === storeId 
        ? { ...s, rating: Math.round(avgRating * 10) / 10, totalRatings: storeRatings.length }
        : s
    ));
    
    // Reset form state
    setShowRatingForms(prev => ({ ...prev, [storeId]: false }));
    setNewRatings(prev => ({ ...prev, [storeId]: 0 }));
    setComments(prev => ({ ...prev, [storeId]: '' }));
    
    alert('Rating submitted successfully!');
  };

  // Admin functions
  const addNewStore = () => {
    if (newStore.name.length < 3 || newStore.name.length > 60) {
      alert('Store name must be between 3-60 characters');
      return;
    }
    if (newStore.address.length > 400) {
      alert('Address must be max 400 characters');
      return;
    }
    
    const store = {
      id: stores.length + 1,
      ...newStore,
      rating: 0,
      totalRatings: 0
    };
    setStores([...stores, store]);
    setNewStore({ name: '', email: '', address: '' });
    setShowAddStoreForm(false);
    alert('Store added successfully!');
  };

  const addNewUser = () => {
    if (newUser.name.length < 3 || newUser.name.length > 60) {
      alert('Name must be between 3-60 characters');
      return;
    }
    if (newUser.address.length > 400) {
      alert('Address must be max 400 characters');
      return;
    }
    if (newUser.password.length < 6 || newUser.password.length > 16) {
      alert('Password must be 6-16 characters');
      return;
    }
    
    const user = {
      id: users.length + 1,
      ...newUser
    };
    setUsers([...users, user]);
    setNewUser({ name: '', email: '', address: '', password: '', role: 'user' });
    setShowAddUserForm(false);
    alert('User added successfully!');
  };

  // Update/Edit rating
  const updateRating = (ratingId: number, newRatingValue: number, newComment: string) => {
    setRatings(ratings.map(r => 
      r.id === ratingId 
        ? { ...r, rating: newRatingValue, comment: newComment }
        : r
    ));
    
    // Recalculate store average
    const rating = ratings.find(r => r.id === ratingId);
    if (rating) {
      const storeRatings = ratings.filter(r => r.storeId === rating.storeId);
      const updatedRatings = storeRatings.map(r => 
        r.id === ratingId ? { ...r, rating: newRatingValue } : r
      );
      const avgRating = updatedRatings.reduce((sum, r) => sum + r.rating, 0) / updatedRatings.length;
      
      setStores(stores.map(s => 
        s.id === rating.storeId 
          ? { ...s, rating: Math.round(avgRating * 10) / 10 }
          : s
      ));
    }
    
    setEditingRating(null);
    alert('Rating updated successfully!');
  };

  // Delete rating
  const deleteRating = (ratingId: number) => {
    const ratingToDelete = ratings.find(r => r.id === ratingId);
    if (!ratingToDelete) return;
    
    setRatings(ratings.filter(r => r.id !== ratingId));
    
    // Recalculate store average
    const storeRatings = ratings.filter(r => r.storeId === ratingToDelete.storeId && r.id !== ratingId);
    const avgRating = storeRatings.length > 0 
      ? storeRatings.reduce((sum, r) => sum + r.rating, 0) / storeRatings.length 
      : 0;
    
    setStores(stores.map(s => 
      s.id === ratingToDelete.storeId 
        ? { ...s, rating: Math.round(avgRating * 10) / 10, totalRatings: storeRatings.length }
        : s
    ));
    
    alert('Rating deleted successfully!');
  };

  // Filtered stores based on search
  const filteredStores = stores.filter(store => 
    store.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    store.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Star rating component
  const StarRating = ({ rating, size = 16, interactive = false, onRate = (rating: number) => {} }: { rating: number, size?: number, interactive?: boolean, onRate?: (rating: number) => void }) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            onClick={interactive ? () => onRate(star) : undefined}
            className={interactive ? 'hover:text-yellow-400 cursor-pointer' : 'cursor-default'}
          >
            {star <= fullStars ? (
              <Star size={size} className="text-yellow-400 fill-current" />
            ) : star === fullStars + 1 && hasHalfStar ? (
              <StarHalf size={size} className="text-yellow-400 fill-current" />
            ) : (
              <Star size={size} className="text-gray-300" />
            )}
          </button>
        ))}
        <span className="ml-2 text-sm text-gray-600">({rating.toFixed(1)})</span>
      </div>
    );
  };

  // Change Password Modal
  const ChangePasswordModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Change Password</h2>
          <button 
            onClick={() => {
              setShowChangePassword(false);
              setPasswordError('');
              setChangePasswordForm({
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
              });
            }}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        
        {passwordError && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
            {passwordError}
          </div>
        )}
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
            <input
              type="password"
              value={changePasswordForm.currentPassword}
              onChange={(e) => setChangePasswordForm({...changePasswordForm, currentPassword: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">New Password (6-16 characters)</label>
            <input
              type="password"
              value={changePasswordForm.newPassword}
              onChange={(e) => setChangePasswordForm({...changePasswordForm, newPassword: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
            <input
              type="password"
              value={changePasswordForm.confirmPassword}
              onChange={(e) => setChangePasswordForm({...changePasswordForm, confirmPassword: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex space-x-2 pt-2">
            <button
              onClick={handleChangePassword}
              className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Change Password
            </button>
            <button
              onClick={() => {
                setShowChangePassword(false);
                setPasswordError('');
                setChangePasswordForm({
                  currentPassword: '',
                  newPassword: '',
                  confirmPassword: ''
                });
              }}
              className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg font-semibold hover:bg-gray-400 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Login View
  if (view === 'login') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-100 to-purple-100 flex flex-col gap-2 items-center justify-center p-4">
        <p className='text-xl font-medium text-gray-600 mb-5'>Made completely with AI Promptings and no self-written code is used!</p>
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <Store className="mx-auto h-12 w-12 text-blue-600 mb-4" />
            <h1 className="text-3xl font-bold text-gray-900">Store Rating Platform</h1>
            <p className="text-gray-600 mt-2">Rate and discover local stores</p>
          </div>
          
          <div className="space-y-4">
            <input
              type="email"
              placeholder="Email"
              value={loginForm.email}
              onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <input
              type="password"
              placeholder="Password"
              value={loginForm.password}
              onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              onClick={handleLogin}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Sign In
            </button>
            <button
              onClick={() => setView('signup')}
              className="w-full bg-gray-100 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-200 transition-colors flex items-center justify-center"
            >
              <UserPlus className="mr-2 h-4 w-4" />
              Create Account
            </button>
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm font-semibold text-gray-700 mb-2">Demo Accounts:</p>
            <div className="text-xs text-gray-600 space-y-1">
              <div>Admin: admin@platform.com / admin123</div>
              <div>User: john@email.com / user123</div>
              <div>Store: manager@techgalaxy.com / store123</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Signup View
  if (view === 'signup') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <UserPlus className="mx-auto h-12 w-12 text-green-600 mb-4" />
            <h1 className="text-3xl font-bold text-gray-900">Create Account</h1>
          </div>
          
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Full Name (3-60 chars)"
              value={signupForm.name}
              onChange={(e) => setSignupForm({...signupForm, name: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
            <input
              type="email"
              placeholder="Email"
              value={signupForm.email}
              onChange={(e) => setSignupForm({...signupForm, email: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
            <input
              type="text"
              placeholder="Address (max 400 chars)"
              value={signupForm.address}
              onChange={(e) => setSignupForm({...signupForm, address: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
            <input
              type="password"
              placeholder="Password (6-16 chars)"
              value={signupForm.password}
              onChange={(e) => setSignupForm({...signupForm, password: e.target.value})}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
            <button
              onClick={handleSignup}
              className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
            >
              Create Account
            </button>
            <button
              onClick={() => setView('login')}
              className="w-full bg-gray-100 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Admin Dashboard
  if (view === 'admin-dashboard') {
    return (
      <div className="min-h-screen bg-gray-50">
        {showChangePassword && <ChangePasswordModal />}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center">
              <BarChart3 className="h-8 w-8 text-blue-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-600">Welcome, {currentUser?.name}</span>
              <button 
                onClick={() => setShowChangePassword(true)}
                className="flex items-center text-blue-600 hover:text-blue-700"
              >
                <Key className="h-4 w-4 mr-1" />
                Change Password
              </button>
              <button onClick={logout} className="flex items-center text-red-600 hover:text-red-700">
                <LogOut className="h-4 w-4 mr-1" />
                Logout
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto p-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-2xl font-bold text-gray-900">{users.length}</p>
                  <p className="text-gray-600">Total Users</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <Store className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-2xl font-bold text-gray-900">{stores.length}</p>
                  <p className="text-gray-600">Total Stores</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <Star className="h-8 w-8 text-yellow-600" />
                <div className="ml-4">
                  <p className="text-2xl font-bold text-gray-900">{ratings.length}</p>
                  <p className="text-gray-600">Total Ratings</p>
                </div>
              </div>
            </div>
          </div>

          {/* Users Management */}
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="p-6 border-b flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">User Management</h2>
              <button
                onClick={() => setShowAddUserForm(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add New User
              </button>
            </div>
            
            {showAddUserForm && (
              <div className="p-6 bg-gray-50 border-b">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Add New User</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Name (3-60 chars)"
                    value={newUser.name}
                    onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    value={newUser.email}
                    onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="Address (max 400 chars)"
                    value={newUser.address}
                    onChange={(e) => setNewUser({...newUser, address: e.target.value})}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="password"
                    placeholder="Password (6-16 chars)"
                    value={newUser.password}
                    onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <select
                    value={newUser.role}
                    onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="user">Normal User</option>
                    <option value="admin">System Administrator</option>
                    <option value="storeowner">Store Owner</option>
                  </select>
                </div>
                <div className="flex space-x-2 mt-4">
                  <button
                    onClick={addNewUser}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Add User
                  </button>
                  <button
                    onClick={() => {
                      setShowAddUserForm(false);
                      setNewUser({ name: '', email: '', address: '', password: '', role: 'user' });
                    }}
                    className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Address</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map(user => (
                    <tr key={user.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          user.role === 'admin' ? 'bg-red-100 text-red-800' :
                          user.role === 'storeowner' ? 'bg-blue-100 text-blue-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{user.address}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Stores List */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">Store Management</h2>
              <button
                onClick={() => setShowAddStoreForm(true)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add New Store
              </button>
            </div>
            
            {showAddStoreForm && (
              <div className="p-6 bg-gray-50 border-b">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Add New Store</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    type="text"
                    placeholder="Store Name (3-60 chars)"
                    value={newStore.name}
                    onChange={(e) => setNewStore({...newStore, name: e.target.value})}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  />
                  <input
                    type="email"
                    placeholder="Store Email"
                    value={newStore.email}
                    onChange={(e) => setNewStore({...newStore, email: e.target.value})}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  />
                  <input
                    type="text"
                    placeholder="Store Address (max 400 chars)"
                    value={newStore.address}
                    onChange={(e) => setNewStore({...newStore, address: e.target.value})}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div className="flex space-x-2 mt-4">
                  <button
                    onClick={addNewStore}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Add Store
                  </button>
                  <button
                    onClick={() => {
                      setShowAddStoreForm(false);
                      setNewStore({ name: '', email: '', address: '' });
                    }}
                    className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Store Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Address</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rating</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {stores.map(store => (
                    <tr key={store.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{store.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{store.email}</td>
                      <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{store.address}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StarRating rating={store.rating} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Store Owner Dashboard
  if (view === 'store-dashboard' && currentUser) {
    const myStore = stores.find(s => s.id === currentUser.storeId);
    const myRatings = ratings.filter(r => r.storeId === currentUser.storeId);

    return (
      <div className="min-h-screen bg-gray-50">
        {showChangePassword && <ChangePasswordModal />}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center">
              <Store className="h-8 w-8 text-green-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">Store Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-600">Welcome, {currentUser.name}</span>
              <button 
                onClick={() => setShowChangePassword(true)}
                className="flex items-center text-blue-600 hover:text-blue-700"
              >
                <Key className="h-4 w-4 mr-1" />
                Change Password
              </button>
              <button onClick={logout} className="flex items-center text-red-600 hover:text-red-700">
                <LogOut className="h-4 w-4 mr-1" />
                Logout
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto p-6">
          {myStore ? (
            <>
              {/* Store Info */}
              <div className="bg-white rounded-lg shadow p-6 mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">{myStore.name}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-600">Email: {myStore.email}</p>
                    <p className="text-gray-600">Address: {myStore.address}</p>
                  </div>
                  <div>
                    <div className="flex items-center mb-2">
                      <StarRating rating={myStore.rating} />
                    </div>
                    <p className="text-gray-600">Total Ratings: {myStore.totalRatings}</p>
                  </div>
                </div>
              </div>

              {/* Customer Ratings */}
              <div className="bg-white rounded-lg shadow">
                <div className="p-6 border-b">
                  <h3 className="text-xl font-semibold text-gray-900">Customer Reviews</h3>
                  <p className="text-sm text-gray-600 mt-1">Users who have submitted ratings for your store</p>
                </div>
                <div className="divide-y divide-gray-200">
                  {myRatings.length > 0 ? (
                    myRatings.map(rating => {
                      const user = users.find(u => u.id === rating.userId);
                      return (
                        <div key={rating.id} className="p-6">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-medium text-gray-900">{user?.name || 'Unknown User'}</h4>
                              <StarRating rating={rating.rating} size={18} />
                            </div>
                            <span className="text-sm text-gray-500">
                              {new Date().toLocaleDateString()} {/* In a real app, you'd store and display the actual rating date */}
                            </span>
                          </div>
                          <p className="mt-2 text-gray-600">{rating.comment}</p>
                        </div>
                      );
                    })
                  ) : (
                    <div className="p-6 text-center text-gray-500">
                      No reviews yet for your store.
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-lg shadow p-6 text-center">
              <Store className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">No Store Assigned</h2>
              <p className="text-gray-600">Your account is not associated with any store.</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // User Dashboard
  if (view === 'user-dashboard' && currentUser) {
    const userRatings = ratings.filter(r => r.userId === currentUser.id);
    
    return (
      <div className="min-h-screen bg-gray-50">
        {showChangePassword && <ChangePasswordModal />}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center">
              <User className="h-8 w-8 text-blue-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">User Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-600">Welcome, {currentUser.name}</span>
              <button 
                onClick={() => setShowChangePassword(true)}
                className="flex items-center text-blue-600 hover:text-blue-700"
              >
                <Key className="h-4 w-4 mr-1" />
                Change Password
              </button>
              <button onClick={logout} className="flex items-center text-red-600 hover:text-red-700">
                <LogOut className="h-4 w-4 mr-1" />
                Logout
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto p-6">
          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search stores by name or address..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Stores List */}
          <div className="grid grid-cols-1 gap-6 mb-8">
            {filteredStores.map(store => (
              <div key={store.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">{store.name}</h3>
                    <p className="text-gray-600 mb-1">{store.email}</p>
                    <p className="text-gray-600 mb-3">{store.address}</p>
                    <StarRating rating={store.rating} />
                    <p className="text-sm text-gray-500 mt-1">{store.totalRatings} ratings</p>
                  </div>
                  
                  {!showRatingForms[store.id] && !userRatings.find(r => r.storeId === store.id) && (
                    <button
                      onClick={() => setShowRatingForms(prev => ({ ...prev, [store.id]: true }))}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Rate Store
                    </button>
                  )}
                  
                  {userRatings.find(r => r.storeId === store.id) && (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          const rating = userRatings.find(r => r.storeId === store.id);
                          if (rating) {
                            setEditingRating(rating);
                            setNewRatings(prev => ({ ...prev, [store.id]: rating.rating }));
                            setComments(prev => ({ ...prev, [store.id]: rating.comment }));
                            setShowRatingForms(prev => ({ ...prev, [store.id]: true }));
                          }
                        }}
                        className="bg-yellow-600 text-white px-3 py-1 rounded-lg hover:bg-yellow-700 transition-colors flex items-center"
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          const rating = userRatings.find(r => r.storeId === store.id);
                          if (rating) deleteRating(rating.id);
                        }}
                        className="bg-red-600 text-white px-3 py-1 rounded-lg hover:bg-red-700 transition-colors flex items-center"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Delete
                      </button>
                    </div>
                  )}
                </div>

                {showRatingForms[store.id] && (
                  <div className="mt-4 pt-4 border-t">
                    <h4 className="font-medium text-gray-900 mb-3">
                      {editingRating ? 'Edit Your Rating' : 'Rate This Store'}
                    </h4>
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-700 mb-2">Your Rating:</p>
                      <StarRating 
                        rating={newRatings[store.id] || 0} 
                        interactive={true}
                        onRate={(rating) => setNewRatings(prev => ({ ...prev, [store.id]: rating }))}
                      />
                    </div>
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Your Comment:</label>
                      <textarea
                        value={comments[store.id] || ''}
                        onChange={(e) => setComments(prev => ({ ...prev, [store.id]: e.target.value }))}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        placeholder="Share your experience with this store..."
                      />
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          if (editingRating) {
                            updateRating(editingRating.id, newRatings[store.id], comments[store.id]);
                          } else {
                            submitRating(store.id, newRatings[store.id], comments[store.id]);
                          }
                        }}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                        disabled={!newRatings[store.id]}
                      >
                        {editingRating ? 'Update Rating' : 'Submit Rating'}
                      </button>
                      <button
                        onClick={() => {
                          setShowRatingForms(prev => ({ ...prev, [store.id]: false }));
                          setNewRatings(prev => ({ ...prev, [store.id]: 0 }));
                          setComments(prev => ({ ...prev, [store.id]: '' }));
                          setEditingRating(null);
                        }}
                        className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* User's Ratings History */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Rating History</h2>
            {userRatings.length > 0 ? (
              <div className="divide-y divide-gray-200">
                {userRatings.map(rating => {
                  const store = stores.find(s => s.id === rating.storeId);
                  return (
                    <div key={rating.id} className="py-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-medium text-gray-900">{store?.name || 'Unknown Store'}</h3>
                          <StarRating rating={rating.rating} size={18} />
                        </div>
                        <span className="text-sm text-gray-500">
                          {new Date().toLocaleDateString()} {/* In a real app, you'd store and display the actual rating date */}
                        </span>
                      </div>
                      <p className="mt-2 text-gray-600">{rating.comment}</p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-gray-600">You haven't rated any stores yet.</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default StoreRatingApp;