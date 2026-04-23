import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const { user } = useAuth();

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const headers = {
        Authorization: `Bearer ${user.token}`,
        'Content-Type': 'application/json',
      };

      const [usersRes, appointmentsRes] = await Promise.all([
        fetch('/api/users', { headers }),
        fetch('/api/appointments', { headers }),
      ]);

      if (usersRes.ok) setUsers(await usersRes.json());
      if (appointmentsRes.ok) setAppointments(await appointmentsRes.json());
    } catch (err) {
      setError('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${user.token}` },
      });

      if (response.ok) {
        setUsers(users.filter((u) => u._id !== userId));
        setSuccess('User deleted successfully');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError('Failed to delete user');
    }
  };

  const toggleUserStatus = async (userId, currentStatus) => {
    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ isActive: !currentStatus }),
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setUsers(users.map((u) => (u._id === userId ? updatedUser : u)));
        setSuccess(`User ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError('Failed to update user status');
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const studentCount = users.filter((u) => u.role === 'student').length;
  const counselorCount = users.filter((u) => u.role === 'counselor').length;
  const adminCount = users.filter((u) => u.role === 'admin').length;
  const pendingCount = appointments.filter((a) => a.status === 'pending').length;
  const completedCount = appointments.filter((a) => a.status === 'completed').length;

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: 'badge-pending',
      accepted: 'badge-accepted',
      rejected: 'badge-rejected',
      completed: 'badge-completed',
      cancelled: 'badge-cancelled',
    };
    return statusMap[status] || 'badge-pending';
  };

  const getRoleBadge = (role) => {
    const roleMap = {
      student: 'role-student',
      counselor: 'role-counselor',
      admin: 'role-admin',
    };
    return roleMap[role] || '';
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading admin panel...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="welcome-banner">
          <h2>Admin Dashboard</h2>
          <p>Manage users, appointments, and monitor the counselling system.</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="dashboard-grid">
          <div className="stat-card">
            <div className="stat-number">{users.length}</div>
            <div className="stat-label">Total Users</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{studentCount}</div>
            <div className="stat-label">Students</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{counselorCount}</div>
            <div className="stat-label">Counselors</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{appointments.length}</div>
            <div className="stat-label">Total Appointments</div>
          </div>
        </div>

        <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          <div className="stat-card">
            <div className="stat-number">{pendingCount}</div>
            <div className="stat-label">Pending Appointments</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{completedCount}</div>
            <div className="stat-label">Completed Sessions</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{adminCount}</div>
            <div className="stat-label">Administrators</div>
          </div>
        </div>

        <div className="tabs">
          {['overview', 'users', 'appointments'].map((tab) => (
            <button
              key={tab}
              className={`tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {{ overview: 'Overview', users: `Users (${users.length})`, appointments: `Appointments (${appointments.length})` }[tab]}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="card">
              <div className="card-title">Recent Users</div>
              {users.slice(0, 5).map((u) => (
                <div key={u._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '14px' }}>{u.name}</div>
                    <div style={{ fontSize: '12px', color: '#888' }}>{u.email}</div>
                  </div>
                  <span className={`role-badge ${getRoleBadge(u.role)}`}>{u.role}</span>
                </div>
              ))}
            </div>

            <div className="card">
              <div className="card-title">Recent Appointments</div>
              {appointments.slice(0, 5).map((apt) => (
                <div key={apt._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '14px' }}>{apt.student?.name}</div>
                    <div style={{ fontSize: '12px', color: '#888' }}>
                      {new Date(apt.date).toLocaleDateString()} • {apt.counselor?.name}
                    </div>
                  </div>
                  <span className={`badge ${getStatusBadge(apt.status)}`}>{apt.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="card">
            <div className="flex-between mb-4">
              <div className="card-title" style={{ border: 'none', padding: 0, margin: 0 }}>User Management</div>
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ padding: '8px 14px', border: '2px solid #e0e0e0', borderRadius: '8px', fontSize: '14px', outline: 'none', width: '250px' }}
              />
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr key={u._id}>
                      <td>
                        <strong>{u.name}</strong>
                        {u.studentId && <div style={{ fontSize: '12px', color: '#888' }}>ID: {u.studentId}</div>}
                        {u.specialization && <div style={{ fontSize: '12px', color: '#888' }}>{u.specialization}</div>}
                      </td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`role-badge ${getRoleBadge(u.role)}`}>{u.role}</span>
                      </td>
                      <td>
                        <span style={{ fontSize: '13px', color: u.isActive ? '#2e7d32' : '#c62828', fontWeight: '600' }}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div className="flex gap-2">
                          <button
                            className={`btn btn-sm ${u.isActive ? 'btn-secondary' : 'btn-success'}`}
                            onClick={() => toggleUserStatus(u._id, u.isActive)}
                            disabled={u._id === user._id}
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => deleteUser(u._id)}
                            disabled={u._id === user._id}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredUsers.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon">No Data</div>
                <p>No users found matching your search.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'appointments' && (
          <div className="card">
            <div className="card-title">All Appointments</div>
            {appointments.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">No Data</div>
                <p>No appointments found.</p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Counselor</th>
                      <th>Date</th>
                      <th>Time Slot</th>
                      <th>Reason</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((apt) => (
                      <tr key={apt._id}>
                        <td>
                          <strong>{apt.student?.name}</strong>
                          <div style={{ fontSize: '12px', color: '#888' }}>{apt.student?.studentId}</div>
                        </td>
                        <td>
                          <strong>{apt.counselor?.name}</strong>
                          <div style={{ fontSize: '12px', color: '#888' }}>{apt.counselor?.specialization}</div>
                        </td>
                        <td>{new Date(apt.date).toLocaleDateString()}</td>
                        <td>{apt.timeSlot}</td>
                        <td>
                          <span style={{ maxWidth: '120px', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {apt.reason}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${getStatusBadge(apt.status)}`}>{apt.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;