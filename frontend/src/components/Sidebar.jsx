import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  const navItems = [
    { to: '/dashboard', icon: 'DB', label: 'Dashboard', roles: ['admin', 'manager', 'employee'] },
    { to: '/projects', icon: 'PJ', label: 'Projects', roles: ['admin', 'manager'] },
    { to: '/tasks', icon: 'TK', label: 'Tasks', roles: ['admin', 'manager', 'employee'] },
    { to: '/employees', icon: 'EM', label: 'Employees', roles: ['admin'] },
    { to: '/profile', icon: 'PR', label: 'Profile', roles: ['admin', 'manager', 'employee'] },
  ];

  const roleConfig = {
    admin: { label: 'Administrator', color: '#1d4ed8', bg: '#dbeafe', border: '#bfdbfe' },
    manager: { label: 'Manager', color: '#b45309', bg: '#ffedd5', border: '#fdba74' },
    employee: { label: 'Employee', color: '#0f766e', bg: '#ccfbf1', border: '#99f6e4' },
  };

  const role = roleConfig[user.role] || {
    label: 'Member',
    color: '#475569',
    bg: '#e2e8f0',
    border: '#cbd5e1',
  };

  return (
    <aside style={styles.sidebar}>
      <div style={styles.logo}>
        <div style={styles.logoIcon}>OF</div>
        <div>
          <span style={styles.logoText}>OrgFlow</span>
          <p style={styles.logoSubtext}>Workspace OS</p>
        </div>
      </div>

      <div style={styles.userCard}>
        <div
          style={{
            ...styles.avatar,
            backgroundColor: user.avatarColor || '#2563eb',
          }}
        >
          {user.name?.charAt(0)?.toUpperCase() || '?'}
        </div>
        <div style={styles.userInfo}>
          <span style={styles.userName}>{user.name || 'Unknown User'}</span>
          <span style={styles.userDept}>{user.department || 'No Department'}</span>
        </div>
      </div>

      <div
        style={{
          ...styles.roleBadge,
          backgroundColor: role.bg,
          color: role.color,
          border: `1px solid ${role.border}`,
        }}
      >
        {role.label}
      </div>

      <div style={styles.divider} />

      <nav style={styles.nav}>
        <p style={styles.navLabel}>Workspace</p>
        {navItems
          .filter((item) => item.roles.includes(user.role))
          .map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              style={({ isActive }) => ({
                ...styles.navLink,
                ...(isActive ? styles.navLinkActive : {}),
              })}
            >
              <span style={styles.navIcon}>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
      </nav>

      <div style={{ flex: 1 }} />
      <div style={styles.divider} />

      <button onClick={handleLogout} style={styles.logoutBtn}>
        Sign out
      </button>
    </aside>
  );
};

const styles = {
  sidebar: {
    width: '260px',
    minHeight: '100vh',
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderRight: '1px solid #d9e4ee',
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 16px',
    position: 'fixed',
    left: 0,
    top: 0,
    bottom: 0,
    zIndex: 100,
    overflowY: 'auto',
    backdropFilter: 'blur(16px)',
    boxShadow: '12px 0 30px rgba(15,23,42,0.04)',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '0 8px',
    marginBottom: '28px',
  },
  logoIcon: {
    width: '40px',
    height: '40px',
    background: 'linear-gradient(135deg, #0f766e, #2563eb)',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '13px',
    fontWeight: '800',
    color: '#ffffff',
    flexShrink: 0,
  },
  logoText: {
    display: 'block',
    fontSize: '21px',
    fontWeight: '800',
    color: '#10233b',
    letterSpacing: '-0.04em',
  },
  logoSubtext: {
    color: '#6b8094',
    fontSize: '12px',
  },
  userCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '14px',
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    marginBottom: '12px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 14px 28px rgba(15,23,42,0.04)',
  },
  avatar: {
    width: '42px',
    height: '42px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
    fontWeight: '700',
    color: '#ffffff',
    flexShrink: 0,
  },
  userInfo: {
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  userName: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#10233b',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  userDept: {
    fontSize: '12px',
    color: '#6b8094',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  roleBadge: {
    padding: '8px 12px',
    borderRadius: '999px',
    fontSize: '13px',
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: '16px',
  },
  divider: {
    height: '1px',
    backgroundColor: '#e2e8f0',
    margin: '8px 0 16px 0',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  navLabel: {
    fontSize: '11px',
    fontWeight: '700',
    color: '#7b90a2',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    padding: '0 12px',
    marginBottom: '8px',
  },
  navLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '11px 12px',
    borderRadius: '14px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#536b82',
    textDecoration: 'none',
    transition: 'all 0.2s ease',
  },
  navLinkActive: {
    backgroundColor: '#eef6ff',
    color: '#2563eb',
    boxShadow: 'inset 0 0 0 1px #bfdbfe',
  },
  navIcon: {
    width: '28px',
    height: '28px',
    borderRadius: '10px',
    backgroundColor: '#f1f5f9',
    color: 'inherit',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '11px',
    fontWeight: '800',
    letterSpacing: '0.04em',
  },
  logoutBtn: {
    padding: '12px',
    backgroundColor: '#fff1f2',
    color: '#be123c',
    border: '1px solid #fecdd3',
    borderRadius: '14px',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
    width: '100%',
    marginTop: '8px',
  },
};

export default Sidebar;
