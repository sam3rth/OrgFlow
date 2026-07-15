import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/useAuth';
import api from '../services/api';
import Alert from '../components/Alert';
import useAlert from '../hooks/useAlert';

const createDefaultForm = {
  name: '',
  email: '',
  password: '',
  role: 'employee',
  department: '',
  isActive: true,
};

const styles = {
  container: {
    padding: '40px',
    maxWidth: '1280px',
    margin: '0 auto',
    animation: 'fadeIn 0.4s ease forwards',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '16px',
    marginBottom: '28px',
  },
  title: {
    fontSize: '30px',
    fontWeight: '700',
    color: '#10233b',
    letterSpacing: '-0.6px',
    marginBottom: '6px',
  },
  subtitle: {
    fontSize: '14px',
    color: '#647b90',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: '16px',
    marginBottom: '24px',
  },
  statCard: {
    padding: '20px',
    backgroundColor: '#ffffff',
    border: '1px solid #dbe5ee',
    borderRadius: '14px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  statLabel: {
    fontSize: '12px',
    color: '#7b90a2',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.6px',
  },
  statValue: {
    fontSize: '28px',
    color: '#10233b',
    fontWeight: '700',
  },
  filtersCard: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
    padding: '18px',
    backgroundColor: '#ffffff',
    border: '1px solid #dbe5ee',
    borderRadius: '14px',
    marginBottom: '24px',
  },
  employeeGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
    gap: '18px',
  },
  employeeCard: {
    backgroundColor: '#ffffff',
    border: '1px solid #dbe5ee',
    borderRadius: '16px',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  cardTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '12px',
  },
  avatar: {
    width: '56px',
    height: '56px',
    borderRadius: '16px',
    color: '#ffffff',
    fontWeight: '700',
    fontSize: '22px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardActions: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
  iconButton: {
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid #d5dfeb',
    backgroundColor: '#f8fbfd',
    color: '#365066',
    fontSize: '12px',
    fontWeight: '600',
  },
  dangerButton: {
    backgroundColor: 'rgba(255,71,87,0.1)',
    border: '1px solid rgba(255,71,87,0.2)',
    color: '#ff4757',
  },
  employeeName: {
    fontSize: '18px',
    color: '#10233b',
    fontWeight: '700',
    marginBottom: '4px',
  },
  employeeEmail: {
    fontSize: '13px',
    color: '#5f7489',
  },
  badgeRow: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
  },
  badge: {
    padding: '5px 10px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: '600',
  },
  metaPanel: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    padding: '14px',
    backgroundColor: '#f7fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
  },
  metaRow: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '12px',
    alignItems: 'center',
  },
  metaLabel: {
    fontSize: '12px',
    color: '#7b90a2',
    fontWeight: '600',
  },
  metaValue: {
    fontSize: '12px',
    color: '#17324a',
    fontWeight: '500',
    textAlign: 'right',
  },
  emptyState: {
    textAlign: 'center',
    padding: '88px 32px',
    backgroundColor: '#ffffff',
    border: '1px solid #dbe5ee',
    borderRadius: '18px',
  },
  emptyIcon: {
    width: '56px',
    height: '56px',
    margin: '0 auto 18px auto',
    borderRadius: '16px',
    backgroundColor: 'rgba(37,99,235,0.1)',
    color: '#2563eb',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '28px',
    fontWeight: '700',
  },
  emptyTitle: {
    fontSize: '18px',
    color: '#10233b',
    fontWeight: '700',
    marginBottom: '8px',
  },
  emptySubtitle: {
    fontSize: '14px',
    color: '#5f7489',
  },
  skeletonList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
    gap: '18px',
  },
  skeletonCard: {
    height: '220px',
    borderRadius: '16px',
    backgroundColor: '#e8eef5',
    animation: 'pulse 1.5s ease infinite',
  },
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(148, 163, 184, 0.28)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    zIndex: 1000,
    backdropFilter: 'blur(4px)',
  },
  modal: {
    width: '100%',
    maxWidth: '620px',
    maxHeight: '90vh',
    overflowY: 'auto',
    padding: '30px',
    borderRadius: '18px',
    backgroundColor: '#ffffff',
    border: '1px solid #dbe5ee',
    boxShadow: '0 30px 80px rgba(15,23,42,0.14)',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  modalTitle: {
    fontSize: '20px',
    color: '#10233b',
    fontWeight: '700',
  },
  closeButton: {
    width: '34px',
    height: '34px',
    borderRadius: '10px',
    border: '1px solid #dbe5ee',
    backgroundColor: '#f8fbfd',
    color: '#647b90',
    fontSize: '12px',
    fontWeight: '700',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  fieldRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  label: {
    fontSize: '13px',
    color: '#365066',
    fontWeight: '600',
  },
  input: {
    width: '100%',
    padding: '12px 14px',
    borderRadius: '10px',
    border: '1px solid #d6e1ec',
    backgroundColor: '#f8fbfd',
    color: '#17324a',
    fontSize: '14px',
    outline: 'none',
  },
  select: {
    width: '100%',
    padding: '12px 14px',
    borderRadius: '10px',
    border: '1px solid #d6e1ec',
    backgroundColor: '#f8fbfd',
    color: '#17324a',
    fontSize: '14px',
    outline: 'none',
    cursor: 'pointer',
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '8px',
  },
  primaryButton: {
    padding: '11px 18px',
    borderRadius: '10px',
    border: 'none',
    background: 'linear-gradient(135deg, #0f766e, #2563eb)',
    color: '#ffffff',
    fontSize: '14px',
    fontWeight: '600',
  },
  secondaryButton: {
    padding: '11px 18px',
    borderRadius: '10px',
    border: '1px solid #dbe5ee',
    backgroundColor: '#ffffff',
    color: '#4d6479',
    fontSize: '14px',
    fontWeight: '600',
  },
};

const EmployeesPage = () => {
  const { user } = useAuth();
  const { alert, showAlert } = useAlert();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [form, setForm] = useState(createDefaultForm);
  const [filters, setFilters] = useState({
    search: '',
    role: 'all',
    status: 'all',
  });

  const fetchUsers = useCallback(async () => {
    try {
      const { data } = await api.get('/users');
      setUsers(data);
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to fetch employees', 'error');
    } finally {
      setLoading(false);
    }
  }, [showAlert]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const resetForm = () => {
    setForm(createDefaultForm);
    setEditUser(null);
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (member) => {
    setEditUser(member);
    setForm({
      name: member.name,
      email: member.email,
      password: '',
      role: member.role,
      department: member.department || '',
      isActive: member.isActive,
    });
    setShowModal(true);
  };

  const filteredUsers = useMemo(() => {
    return users.filter((member) => {
      const query = filters.search.toLowerCase();
      const matchesSearch =
        member.name.toLowerCase().includes(query) ||
        member.email.toLowerCase().includes(query) ||
        member.department?.toLowerCase().includes(query);
      const matchesRole = filters.role === 'all' || member.role === filters.role;
      const matchesStatus =
        filters.status === 'all' ||
        (filters.status === 'active' && member.isActive) ||
        (filters.status === 'inactive' && !member.isActive);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, filters]);

  const stats = {
    total: users.length,
    admins: users.filter((member) => member.role === 'admin').length,
    managers: users.filter((member) => member.role === 'manager').length,
    employees: users.filter((member) => member.role === 'employee').length,
    active: users.filter((member) => member.isActive).length,
  };

  const roleStyles = {
    admin: { color: '#2563eb', bg: '#eff6ff', label: 'Admin' },
    manager: { color: '#b45309', bg: '#fff7ed', label: 'Manager' },
    employee: { color: '#0f766e', bg: '#ecfdf5', label: 'Employee' },
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editUser) {
        const isSelf = editUser._id.toString() === user?._id?.toString();

        if (isSelf && form.isActive === false) {
          return showAlert('You cannot deactivate your own account', 'error');
        }

        await api.put(`/users/${editUser._id}`, {
          role: form.role,
          department: form.department,
          isActive: form.isActive,
        });
        showAlert('Employee updated successfully', 'success');
      } else {
        await api.post('/users', {
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role,
          department: form.department,
        });
        showAlert('Employee created successfully', 'success');
      }

      setShowModal(false);
      resetForm();
      setLoading(true);
      fetchUsers();
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to save employee', 'error');
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Delete this employee account?')) return;

    try {
      await api.delete(`/users/${userId}`);
      showAlert('Employee deleted successfully', 'success');
      setLoading(true);
      fetchUsers();
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to delete employee', 'error');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Employees</h2>
          <p style={styles.subtitle}>Manage roles, departments, and account status</p>
        </div>
        <button onClick={openCreateModal} style={styles.primaryButton}>
          + Add Employee
        </button>
      </div>

      <Alert alert={alert} />

      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <span style={styles.statLabel}>Total People</span>
          <span style={styles.statValue}>{stats.total}</span>
        </div>
        <div style={styles.statCard}>
          <span style={styles.statLabel}>Admins</span>
          <span style={styles.statValue}>{stats.admins}</span>
        </div>
        <div style={styles.statCard}>
          <span style={styles.statLabel}>Managers</span>
          <span style={styles.statValue}>{stats.managers}</span>
        </div>
        <div style={styles.statCard}>
          <span style={styles.statLabel}>Employees</span>
          <span style={styles.statValue}>{stats.employees}</span>
        </div>
        <div style={styles.statCard}>
          <span style={styles.statLabel}>Active Accounts</span>
          <span style={styles.statValue}>{stats.active}</span>
        </div>
      </div>

      <div style={styles.filtersCard}>
        <input
          type='text'
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          placeholder='Search by name, email, or department'
          style={{ ...styles.input, flex: 2 }}
        />
        <select
          value={filters.role}
          onChange={(e) => setFilters({ ...filters, role: e.target.value })}
          style={styles.select}
        >
          <option value='all'>All Roles</option>
          <option value='admin'>Admin</option>
          <option value='manager'>Manager</option>
          <option value='employee'>Employee</option>
        </select>
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          style={styles.select}
        >
          <option value='all'>All Statuses</option>
          <option value='active'>Active</option>
          <option value='inactive'>Inactive</option>
        </select>
      </div>

      {loading ? (
        <div style={styles.skeletonList}>
          {[1, 2, 3, 4].map((item) => (
            <div key={item} style={styles.skeletonCard} />
          ))}
        </div>
      ) : filteredUsers.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>+</div>
          <p style={styles.emptyTitle}>No employees found</p>
          <p style={styles.emptySubtitle}>
            Try a different filter or add a new teammate to the workspace.
          </p>
        </div>
      ) : (
        <div style={styles.employeeGrid}>
          {filteredUsers.map((member) => {
            const roleStyle = roleStyles[member.role] || roleStyles.employee;
            const isSelf = member._id.toString() === user?._id?.toString();

            return (
              <div key={member._id} style={styles.employeeCard}>
                <div style={styles.cardTop}>
                  <div
                    style={{
                      ...styles.avatar,
                      backgroundColor: member.avatarColor || '#2563eb',
                    }}
                  >
                    {member.name?.charAt(0).toUpperCase()}
                  </div>
                  <div style={styles.cardActions}>
                    <button onClick={() => openEditModal(member)} style={styles.iconButton}>
                      Edit
                    </button>
                    {!isSelf && (
                      <button
                        onClick={() => handleDelete(member._id)}
                        style={{ ...styles.iconButton, ...styles.dangerButton }}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <h3 style={styles.employeeName}>{member.name}</h3>
                  <p style={styles.employeeEmail}>{member.email}</p>
                </div>

                <div style={styles.badgeRow}>
                  <span
                    style={{
                      ...styles.badge,
                      color: roleStyle.color,
                      backgroundColor: roleStyle.bg,
                    }}
                  >
                    {roleStyle.label}
                  </span>
                  <span
                    style={{
                      ...styles.badge,
                      color: member.isActive ? '#15803d' : '#dc2626',
                      backgroundColor: member.isActive ? '#f0fdf4' : '#fef2f2',
                    }}
                  >
                    {member.isActive ? 'Active' : 'Inactive'}
                  </span>
                  {isSelf && (
                    <span
                      style={{
                        ...styles.badge,
                        color: '#2563eb',
                        backgroundColor: '#eff6ff',
                      }}
                    >
                      You
                    </span>
                  )}
                </div>

                <div style={styles.metaPanel}>
                  <div style={styles.metaRow}>
                    <span style={styles.metaLabel}>Department</span>
                    <span style={styles.metaValue}>{member.department || 'Unassigned'}</span>
                  </div>
                  <div style={styles.metaRow}>
                    <span style={styles.metaLabel}>Joined</span>
                    <span style={styles.metaValue}>
                      {new Date(member.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>{editUser ? 'Edit Employee' : 'Add Employee'}</h3>
              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                style={styles.closeButton}
              >
                X
              </button>
            </div>

            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.fieldRow}>
                <div style={styles.field}>
                  <label style={styles.label}>Full Name</label>
                  <input
                    type='text'
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    style={styles.input}
                    disabled={Boolean(editUser)}
                    required
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Email</label>
                  <input
                    type='email'
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    style={styles.input}
                    disabled={Boolean(editUser)}
                    required
                  />
                </div>
              </div>

              {!editUser && (
                <div style={styles.field}>
                  <label style={styles.label}>Password</label>
                  <input
                    type='password'
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    style={styles.input}
                    placeholder='At least 6 characters'
                    required
                  />
                </div>
              )}

              <div style={styles.fieldRow}>
                <div style={styles.field}>
                  <label style={styles.label}>Role</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    style={styles.select}
                    disabled={editUser?._id?.toString() === user?._id?.toString()}
                  >
                    <option value='employee'>Employee</option>
                    <option value='manager'>Manager</option>
                    <option value='admin'>Admin</option>
                  </select>
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Department</label>
                  <input
                    type='text'
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    style={styles.input}
                    placeholder='e.g. Engineering'
                  />
                </div>
              </div>

              {editUser && (
                <>
                  <p style={{ fontSize: '13px', color: '#647b90', margin: 0 }}>
                    Name and email stay fixed. Update role, department, or account status below.
                  </p>
                  <div style={styles.field}>
                    <label style={styles.label}>Account Status</label>
                    <select
                      value={String(form.isActive)}
                      onChange={(e) =>
                        setForm({ ...form, isActive: e.target.value === 'true' })
                      }
                      style={styles.select}
                      disabled={editUser._id.toString() === user?._id?.toString()}
                    >
                      <option value='true'>Active</option>
                      <option value='false'>Inactive</option>
                    </select>
                    {editUser._id.toString() === user?._id?.toString() && (
                      <span style={{ fontSize: '12px', color: '#647b90' }}>
                        You cannot deactivate your own account.
                      </span>
                    )}
                  </div>
                </>
              )}

              <div style={styles.modalActions}>
                <button
                  type='button'
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  style={styles.secondaryButton}
                >
                  Cancel
                </button>
                <button type='submit' style={styles.primaryButton}>
                  {editUser ? 'Save Changes' : 'Create Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeesPage;
