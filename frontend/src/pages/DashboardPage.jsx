import { useState, useEffect } from 'react';
import { useAuth } from '../context/useAuth';
import { Link } from 'react-router-dom';
import api from '../services/api';

const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: tasks } = await api.get('/tasks');
        setRecentTasks(tasks.slice(0, 5));

        const statsData = {
          totalTasks: tasks.length,
          inProgressTasks: tasks.filter((task) => task.status === 'in-progress').length,
          reviewTasks: tasks.filter((task) => task.status === 'review').length,
          doneTasks: tasks.filter((task) => task.status === 'done').length,
        };

        if (user?.role === 'admin') {
          const { data: users } = await api.get('/users');
          const { data: projects } = await api.get('/projects');
          statsData.totalUsers = users.length;
          statsData.totalProjects = projects.length;
          statsData.activeProjects = projects.filter((project) => project.status === 'active').length;
        }

        if (user?.role === 'manager') {
          const { data: projects } = await api.get('/projects');
          statsData.totalProjects = projects.length;
          statsData.activeProjects = projects.filter((project) => project.status === 'active').length;
        }

        setStats(statsData);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const getStatCards = () => {
    const cards = [
      {
        label: 'Total Tasks',
        value: stats?.totalTasks ?? 0,
        icon: 'TS',
        color: '#2563eb',
        bg: '#eff6ff',
        border: '#bfdbfe',
      },
      {
        label: 'In Progress',
        value: stats?.inProgressTasks ?? 0,
        icon: 'IP',
        color: '#0f766e',
        bg: '#ecfdf5',
        border: '#99f6e4',
      },
      {
        label: 'Under Review',
        value: stats?.reviewTasks ?? 0,
        icon: 'RV',
        color: '#b45309',
        bg: '#fff7ed',
        border: '#fed7aa',
      },
      {
        label: 'Completed',
        value: stats?.doneTasks ?? 0,
        icon: 'DN',
        color: '#15803d',
        bg: '#f0fdf4',
        border: '#bbf7d0',
      },
    ];

    if (user?.role === 'admin' || user?.role === 'manager') {
      cards.push(
        {
          label: 'Total Projects',
          value: stats?.totalProjects ?? 0,
          icon: 'PJ',
          color: '#7c3aed',
          bg: '#f5f3ff',
          border: '#ddd6fe',
        },
        {
          label: 'Active Projects',
          value: stats?.activeProjects ?? 0,
          icon: 'AC',
          color: '#0f766e',
          bg: '#ecfeff',
          border: '#a5f3fc',
        }
      );
    }

    if (user?.role === 'admin') {
      cards.push({
        label: 'Total Employees',
        value: stats?.totalUsers ?? 0,
        icon: 'EM',
        color: '#be185d',
        bg: '#fdf2f8',
        border: '#fbcfe8',
      });
    }

    return cards;
  };

  const getStatusStyle = (status) => {
    const stylesByStatus = {
      todo: { color: '#64748b', bg: '#f1f5f9', label: 'To do' },
      'in-progress': { color: '#0f766e', bg: '#ecfdf5', label: 'In progress' },
      review: { color: '#b45309', bg: '#fff7ed', label: 'Review' },
      done: { color: '#15803d', bg: '#f0fdf4', label: 'Done' },
    };

    return stylesByStatus[status] || stylesByStatus.todo;
  };

  const getPriorityStyle = (priority) => {
    const stylesByPriority = {
      low: { color: '#15803d', label: 'Low' },
      medium: { color: '#b45309', label: 'Medium' },
      high: { color: '#dc2626', label: 'High' },
      urgent: { color: '#be123c', label: 'Urgent' },
    };

    return stylesByPriority[priority] || stylesByPriority.medium;
  };

  const roleGreeting = {
    admin: "Here's your company overview",
    manager: "Here's your team overview",
    employee: "Here's your work overview",
  };

  const quickActions = {
    admin: [
      { label: 'Create Project', icon: 'PJ', to: '/projects', color: '#2563eb' },
      { label: 'Add Employee', icon: 'EM', to: '/employees', color: '#0f766e' },
      { label: 'View All Tasks', icon: 'TK', to: '/tasks', color: '#b45309' },
    ],
    manager: [
      { label: 'My Projects', icon: 'PJ', to: '/projects', color: '#2563eb' },
      { label: 'Manage Tasks', icon: 'TK', to: '/tasks', color: '#0f766e' },
    ],
    employee: [
      { label: 'My Tasks', icon: 'TK', to: '/tasks', color: '#2563eb' },
      { label: 'My Profile', icon: 'PR', to: '/profile', color: '#0f766e' },
    ],
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Welcome back, {user?.name?.split(' ')[0]}</h1>
          <p style={styles.subtitle}>{roleGreeting[user?.role]}</p>
        </div>
        <div style={styles.dateBox}>
          <span style={styles.dateLabel}>Today</span>
          <span style={styles.dateText}>
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </span>
        </div>
      </div>

      {loading ? (
        <div style={styles.skeletonGrid}>
          {[1, 2, 3, 4].map((item) => (
            <div key={item} style={styles.skeletonCard} />
          ))}
        </div>
      ) : (
        <div style={styles.statsGrid}>
          {getStatCards().map((card) => (
            <div
              key={card.label}
              style={{
                ...styles.statCard,
                backgroundColor: card.bg,
                border: `1px solid ${card.border}`,
              }}
            >
              <div style={styles.statTop}>
                <span style={{ ...styles.statIcon, color: card.color }}>{card.icon}</span>
                <span style={{ ...styles.statValue, color: card.color }}>{card.value}</span>
              </div>
              <p style={styles.statLabel}>{card.label}</p>
            </div>
          ))}
        </div>
      )}

      <div style={styles.bottomGrid}>
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <div>
              <h3 style={styles.cardTitle}>Recent Tasks</h3>
              <p style={styles.cardSubtitle}>Track the latest work activity across your workspace.</p>
            </div>
            <Link to='/tasks' style={styles.viewAll}>
              View all
            </Link>
          </div>
          {loading ? (
            <div style={styles.skeletonList}>
              {[1, 2, 3].map((item) => (
                <div key={item} style={styles.skeletonRow} />
              ))}
            </div>
          ) : recentTasks.length === 0 ? (
            <div style={styles.emptyState}>
              <span style={styles.emptyIcon}>TK</span>
              <p style={styles.emptyText}>No tasks have been created yet.</p>
            </div>
          ) : (
            <div style={styles.taskList}>
              {recentTasks.map((task) => {
                const statusStyle = getStatusStyle(task.status);
                const priorityStyle = getPriorityStyle(task.priority);

                return (
                  <div key={task._id} style={styles.taskItem}>
                    <div style={styles.taskLeft}>
                      <p style={styles.taskTitle}>{task.title}</p>
                      <p style={styles.taskProject}>{task.project?.name || 'No project assigned'}</p>
                    </div>
                    <div style={styles.taskRight}>
                      <span
                        style={{
                          ...styles.badge,
                          color: statusStyle.color,
                          backgroundColor: statusStyle.bg,
                        }}
                      >
                        {statusStyle.label}
                      </span>
                      <span
                        style={{
                          ...styles.priorityDot,
                          backgroundColor: priorityStyle.color,
                        }}
                        title={priorityStyle.label}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div style={styles.rightCol}>
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Quick Actions</h3>
            <p style={styles.cardSubtitle}>Jump into the actions most relevant to your role.</p>
            <div style={styles.actionsList}>
              {quickActions[user?.role]?.map((action) => (
                <Link key={action.label} to={action.to} style={styles.actionItem}>
                  <div
                    style={{
                      ...styles.actionIcon,
                      backgroundColor: `${action.color}14`,
                      color: action.color,
                    }}
                  >
                    {action.icon}
                  </div>
                  <span style={styles.actionLabel}>{action.label}</span>
                  <span style={styles.actionArrow}>Go</span>
                </Link>
              ))}
            </div>
          </div>

          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Your Permissions</h3>
            <p style={styles.cardSubtitle}>What your role can do in OrgFlow.</p>
            <div style={styles.permList}>
              {[
                { label: 'View assigned work', allowed: true },
                {
                  label: 'Create and edit tasks',
                  allowed: user?.role === 'admin' || user?.role === 'manager',
                },
                {
                  label:
                    user?.role === 'manager'
                      ? 'Update team and project status'
                      : 'Create and manage projects',
                  allowed: user?.role === 'admin' || user?.role === 'manager',
                },
                { label: 'Delete tasks', allowed: user?.role === 'admin' },
                { label: 'Manage employees', allowed: user?.role === 'admin' },
              ].map((permission) => (
                <div key={permission.label} style={styles.permItem}>
                  <span style={styles.permLabel}>{permission.label}</span>
                  <span
                    style={{
                      ...styles.permBadge,
                      color: permission.allowed ? '#15803d' : '#dc2626',
                      backgroundColor: permission.allowed ? '#f0fdf4' : '#fef2f2',
                      border: permission.allowed ? '1px solid #bbf7d0' : '1px solid #fecaca',
                    }}
                  >
                    {permission.allowed ? 'Allowed' : 'Restricted'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '40px',
    maxWidth: '1200px',
    margin: '0 auto',
    animation: 'fadeIn 0.4s ease forwards',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '20px',
    marginBottom: '36px',
  },
  title: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#10233b',
    marginBottom: '8px',
    letterSpacing: '-0.04em',
  },
  subtitle: {
    fontSize: '15px',
    color: '#5b708b',
  },
  dateBox: {
    minWidth: '220px',
    padding: '14px 16px',
    backgroundColor: 'rgba(255, 255, 255, 0.86)',
    border: '1px solid rgba(148, 163, 184, 0.2)',
    borderRadius: '16px',
    boxShadow: '0 18px 40px rgba(15, 23, 42, 0.08)',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  dateLabel: {
    fontSize: '12px',
    fontWeight: '700',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    color: '#2563eb',
  },
  dateText: {
    fontSize: '14px',
    color: '#28415c',
    fontWeight: '600',
  },
  skeletonGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
    gap: '16px',
    marginBottom: '32px',
  },
  skeletonCard: {
    height: '108px',
    backgroundColor: 'rgba(255,255,255,0.75)',
    borderRadius: '18px',
    border: '1px solid rgba(148, 163, 184, 0.18)',
    animation: 'pulse 1.5s ease infinite',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
    gap: '16px',
    marginBottom: '32px',
  },
  statCard: {
    padding: '22px',
    borderRadius: '18px',
    boxShadow: '0 18px 40px rgba(15, 23, 42, 0.07)',
  },
  statTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
  },
  statIcon: {
    width: '38px',
    height: '38px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.78)',
    fontSize: '12px',
    fontWeight: '700',
    letterSpacing: '0.08em',
  },
  statValue: {
    fontSize: '30px',
    fontWeight: '700',
    letterSpacing: '-0.06em',
  },
  statLabel: {
    fontSize: '13px',
    color: '#5b708b',
    fontWeight: '600',
  },
  bottomGrid: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) 360px',
    gap: '24px',
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.86)',
    borderRadius: '22px',
    padding: '24px',
    border: '1px solid rgba(148, 163, 184, 0.18)',
    boxShadow: '0 24px 48px rgba(15, 23, 42, 0.08)',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '16px',
    marginBottom: '20px',
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#10233b',
    marginBottom: '6px',
    letterSpacing: '-0.03em',
  },
  cardSubtitle: {
    fontSize: '13px',
    color: '#6b7f97',
    lineHeight: 1.5,
  },
  viewAll: {
    fontSize: '13px',
    color: '#2563eb',
    fontWeight: '700',
    textDecoration: 'none',
    whiteSpace: 'nowrap',
  },
  skeletonList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  skeletonRow: {
    height: '62px',
    backgroundColor: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '14px',
    animation: 'pulse 1.5s ease infinite',
  },
  emptyState: {
    textAlign: 'center',
    padding: '36px 18px',
  },
  emptyIcon: {
    width: '52px',
    height: '52px',
    borderRadius: '16px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    fontWeight: '700',
    letterSpacing: '0.08em',
    color: '#2563eb',
    backgroundColor: '#eff6ff',
    marginBottom: '14px',
  },
  emptyText: {
    fontSize: '14px',
    color: '#6b7f97',
  },
  taskList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  taskItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '16px',
    padding: '14px 16px',
    backgroundColor: '#f8fbff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
  },
  taskLeft: {
    flex: 1,
    overflow: 'hidden',
  },
  taskTitle: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#10233b',
    marginBottom: '4px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  taskProject: {
    fontSize: '12px',
    color: '#5b708b',
  },
  taskRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flexShrink: 0,
  },
  badge: {
    padding: '6px 12px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: '700',
  },
  priorityDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    flexShrink: 0,
  },
  rightCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  actionsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    marginTop: '18px',
  },
  actionItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    padding: '14px 16px',
    backgroundColor: '#f8fbff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    textDecoration: 'none',
  },
  actionIcon: {
    width: '40px',
    height: '40px',
    borderRadius: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: '700',
    letterSpacing: '0.08em',
    flexShrink: 0,
  },
  actionLabel: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#10233b',
  },
  actionArrow: {
    marginLeft: 'auto',
    color: '#6b7f97',
    fontSize: '12px',
    fontWeight: '700',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
  },
  permList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    marginTop: '18px',
  },
  permItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '16px',
    padding: '12px 14px',
    backgroundColor: '#f8fbff',
    borderRadius: '14px',
    border: '1px solid #e2e8f0',
  },
  permLabel: {
    fontSize: '13px',
    color: '#28415c',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  permBadge: {
    padding: '5px 10px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: '700',
  },
};

export default DashboardPage;
