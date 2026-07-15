import { useEffect, useState } from 'react';
import { useAuth } from '../context/useAuth';
import api from '../services/api';
import Alert from '../components/Alert';
import useAlert from '../hooks/useAlert';

const ProfilePage = () => {
  const { user, updateUser, login } = useAuth();
  const { alert, showAlert } = useAlert();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    department: '',
    password: '',
    confirmPassword: '',
  });

  useEffect(() => {
    if (!user) return;
    setFormData((current) => ({
      ...current,
      name: user.name || '',
      department: user.department || '',
    }));
  }, [user]);

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (formData.password && formData.password !== formData.confirmPassword) {
      return showAlert('Passwords do not match', 'error');
    }

    if (formData.password && formData.password.length < 6) {
      return showAlert('Password must be at least 6 characters', 'error');
    }

    setLoading(true);

    try {
      const payload = {
        name: formData.name,
        department: formData.department,
      };

      if (formData.password) payload.password = formData.password;

      const { data } = await api.put('/auth/profile', payload);

      const nextUser = {
        _id: data._id,
        name: data.name,
        email: data.email,
        role: data.role,
        department: data.department,
        avatarColor: data.avatarColor,
        isActive: user?.isActive !== false,
      };

      if (data.token) {
        login(nextUser, data.token);
      } else {
        updateUser(nextUser);
      }

      showAlert('Profile updated successfully', 'success');
      setFormData({ ...formData, password: '', confirmPassword: '' });
    } catch (error) {
      showAlert(error.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const roleConfig = {
    admin: {
      label: 'Administrator',
      color: '#2563eb',
      bg: '#eff6ff',
      border: '#bfdbfe',
      icon: 'AD',
    },
    manager: {
      label: 'Manager',
      color: '#b45309',
      bg: '#fff7ed',
      border: '#fed7aa',
      icon: 'MG',
    },
    employee: {
      label: 'Employee',
      color: '#0f766e',
      bg: '#ecfdf5',
      border: '#99f6e4',
      icon: 'EM',
    },
  };

  const role = roleConfig[user?.role];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Profile Settings</h2>
        <p style={styles.subtitle}>Manage your account details and keep your workspace identity current.</p>
      </div>

      <div style={styles.grid}>
        <div style={styles.profileCard}>
          <div
            style={{
              ...styles.bigAvatar,
              backgroundColor: user?.avatarColor || '#2563eb',
            }}
          >
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <h3 style={styles.profileName}>{user?.name}</h3>
          <p style={styles.profileEmail}>{user?.email}</p>
          <div
            style={{
              ...styles.roleBadge,
              backgroundColor: role?.bg,
              color: role?.color,
              border: `1px solid ${role?.border}`,
            }}
          >
            <span style={styles.roleBadgeIcon}>{role?.icon}</span>
            {role?.label}
          </div>
          {user?.department && <div style={styles.deptBadge}>{user.department}</div>}
          <div style={styles.infoList}>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Workspace status</span>
              <span
                style={{
                  ...styles.infoValue,
                  color: user?.isActive === false ? '#dc2626' : '#15803d',
                }}
              >
                {user?.isActive === false ? 'Inactive' : 'Active'}
              </span>
            </div>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Role access</span>
              <span style={styles.infoValue}>{role?.label}</span>
            </div>
          </div>
        </div>

        <div style={styles.formCard}>
          <h3 style={styles.formTitle}>Edit Information</h3>
          <p style={styles.formSubtitle}>Update your name, department, and password from one place.</p>
          <Alert alert={alert} />
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formSection}>
              <p style={styles.sectionLabel}>Personal Information</p>
              <div style={styles.field}>
                <label style={styles.label}>Full name</label>
                <input
                  type='text'
                  name='name'
                  value={formData.name}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder='Your full name'
                  required
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Email address</label>
                <input
                  type='email'
                  value={user?.email}
                  style={{ ...styles.input, opacity: 0.6, cursor: 'not-allowed', backgroundColor: '#f8fafc' }}
                  disabled
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Department</label>
                <input
                  type='text'
                  name='department'
                  value={formData.department}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder='Engineering, Operations, Design'
                />
              </div>
            </div>

            <div style={styles.divider} />

            <div style={styles.formSection}>
              <p style={styles.sectionLabel}>Password</p>
              <div style={styles.field}>
                <label style={styles.label}>New password</label>
                <input
                  type='password'
                  name='password'
                  value={formData.password}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder='Leave blank to keep your current password'
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Confirm new password</label>
                <input
                  type='password'
                  name='confirmPassword'
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder='Repeat your new password'
                />
              </div>
            </div>

            <button
              type='submit'
              style={{ ...styles.submitBtn, opacity: loading ? 0.75 : 1 }}
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '40px',
    maxWidth: '1080px',
    margin: '0 auto',
    animation: 'fadeIn 0.4s ease forwards',
  },
  header: {
    marginBottom: '32px',
  },
  title: {
    fontSize: '30px',
    fontWeight: '700',
    color: '#10233b',
    marginBottom: '8px',
    letterSpacing: '-0.04em',
  },
  subtitle: {
    fontSize: '15px',
    color: '#5b708b',
    maxWidth: '640px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '300px minmax(0, 1fr)',
    gap: '24px',
    alignItems: 'start',
  },
  profileCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.86)',
    borderRadius: '24px',
    padding: '32px 24px',
    border: '1px solid rgba(148, 163, 184, 0.18)',
    boxShadow: '0 24px 48px rgba(15, 23, 42, 0.08)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    gap: '12px',
  },
  bigAvatar: {
    width: '88px',
    height: '88px',
    borderRadius: '24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '34px',
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: '10px',
    boxShadow: '0 18px 32px rgba(37, 99, 235, 0.22)',
  },
  profileName: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#10233b',
  },
  profileEmail: {
    fontSize: '13px',
    color: '#6b7f97',
  },
  roleBadge: {
    padding: '7px 16px',
    borderRadius: '999px',
    fontSize: '13px',
    fontWeight: '700',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
  },
  roleBadgeIcon: {
    display: 'inline-flex',
    width: '22px',
    height: '22px',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '999px',
    backgroundColor: 'rgba(255,255,255,0.7)',
    fontSize: '10px',
    letterSpacing: '0.08em',
  },
  deptBadge: {
    padding: '7px 14px',
    backgroundColor: '#f8fbff',
    border: '1px solid #dbeafe',
    borderRadius: '999px',
    fontSize: '13px',
    color: '#28415c',
    fontWeight: '600',
  },
  infoList: {
    width: '100%',
    marginTop: '10px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  infoItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 14px',
    backgroundColor: '#f8fbff',
    borderRadius: '14px',
    border: '1px solid #e2e8f0',
    gap: '12px',
  },
  infoLabel: {
    fontSize: '12px',
    color: '#6b7f97',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  infoValue: {
    fontSize: '13px',
    color: '#10233b',
    fontWeight: '700',
  },
  formCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.86)',
    borderRadius: '24px',
    padding: '32px',
    border: '1px solid rgba(148, 163, 184, 0.18)',
    boxShadow: '0 24px 48px rgba(15, 23, 42, 0.08)',
  },
  formTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#10233b',
    marginBottom: '8px',
  },
  formSubtitle: {
    fontSize: '14px',
    color: '#6b7f97',
    marginBottom: '24px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
  },
  formSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    marginBottom: '24px',
  },
  sectionLabel: {
    fontSize: '12px',
    fontWeight: '700',
    color: '#2563eb',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#28415c',
  },
  input: {
    padding: '13px 16px',
    backgroundColor: '#ffffff',
    border: '1px solid #d8e1ec',
    borderRadius: '14px',
    color: '#10233b',
    fontSize: '14px',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  },
  divider: {
    height: '1px',
    backgroundColor: '#e2e8f0',
    margin: '4px 0 24px 0',
  },
  submitBtn: {
    padding: '14px',
    background: 'linear-gradient(135deg, #2563eb, #0f766e)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '14px',
    fontSize: '15px',
    fontWeight: '700',
    cursor: 'pointer',
    marginTop: '4px',
    width: '100%',
    boxShadow: '0 18px 30px rgba(37, 99, 235, 0.18)',
  },
};

export default ProfilePage;
