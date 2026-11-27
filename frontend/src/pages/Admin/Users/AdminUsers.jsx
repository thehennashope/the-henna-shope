import React, { useEffect, useMemo, useState } from 'react';
import { Ban, CheckCircle2, Users } from 'lucide-react';
import Swal from 'sweetalert2';
import { getUsers, toggleUserBlock } from '../../../services/userService';
import { useStore } from '../../../context/StoreContext';
import SearchBar from '../../../components/SearchBar';
import LoadingSpinner from '../../../components/LoadingSpinner';
import EmptyState from '../../../components/EmptyState';

export default function AdminUsers() {
  const { showNotice } = useStore();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadUsers() {
      try {
        setLoading(true);
        setError('');
        const list = await getUsers();
        if (active) setUsers(list);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load users.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadUsers();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter(
      (u) =>
        !q ||
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q)
    );
  }, [users, query]);

  async function handleToggleBlock(user) {
    const nextBlocked = !user.isBlocked;

    const result = await Swal.fire({
      title: nextBlocked ? 'Block user?' : 'Unblock user?',
      text: nextBlocked
        ? `Block ${user.name} (${user.email})? They will be logged out immediately and unable to access protected features.`
        : `Restore access for ${user.name} (${user.email})?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: nextBlocked ? 'Yes, block user' : 'Yes, unblock user',
      cancelButtonText: 'Cancel',
      confirmButtonColor: nextBlocked ? '#a33b32' : '#294b38',
      cancelButtonColor: '#6f786b',
      background: '#fffdf7',
      color: '#294b38',
    });

    if (!result.isConfirmed) return;

    try {
      setUpdatingId(user._id);
      const data = await toggleUserBlock(user._id, nextBlocked);
      setUsers((prev) =>
        prev.map((u) => (u._id === user._id ? data.user : u))
      );
      showNotice(
        data.message ||
          (nextBlocked ? 'User blocked successfully.' : 'User unblocked.')
      );
    } catch (err) {
      Swal.fire({
        title: 'Action failed',
        text: err.message || 'Could not update user status.',
        icon: 'error',
        confirmButtonColor: '#294b38',
      });
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <h2>Users</h2>
          <p>
            Manage registered customer accounts ({filtered.length} of{' '}
            {users.length}).
          </p>
        </div>
      </div>

      <div className="admin-toolbar">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search by name or email..."
          ariaLabel="Search users"
        />
      </div>

      {loading ? (
        <LoadingSpinner message="Loading users..." />
      ) : error ? (
        <EmptyState title="Unable to load users" description={error} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          description="Registered customers will appear here."
        />
      ) : (
        <div className="admin-card">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr key={user._id}>
                    <td>
                      <strong>{user.name}</strong>
                    </td>
                    <td>{user.email}</td>
                    <td>
                      <span
                        className={`admin-status-pill ${
                          user.isBlocked ? 'danger' : 'success'
                        }`}
                      >
                        {user.isBlocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          disabled={updatingId === user._id}
                          onClick={() => handleToggleBlock(user)}
                          className={`button outline admin-user-action-btn ${
                            user.isBlocked ? '' : 'admin-danger-btn'
                          }`}
                        >
                          {user.isBlocked ? (
                            <>
                              <CheckCircle2 size={14} /> Unblock
                            </>
                          ) : (
                            <>
                              <Ban size={14} /> Block
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
