import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/useAuth';
import api from '../services/api';
import Alert from '../components/Alert';
import useAlert from '../hooks/useAlert';

const defaultForm = {
  title: '',
  description: '',
  priority: 'medium',
  status: 'todo',
  project: '',
  assignedTo: '',
  dueDate: '',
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
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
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
  taskGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '18px',
  },
  taskCard: {
    backgroundColor: '#ffffff',
    border: '1px solid #dbe5ee',
    borderRadius: '16px',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  },
  taskTop: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '12px',
    alignItems: 'flex-start',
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
  taskBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  taskTitle: {
    fontSize: '18px',
    color: '#10233b',
    fontWeight: '700',
    lineHeight: '1.35',
  },
  taskDescription: {
    fontSize: '13px',
    color: '#5f7489',
    lineHeight: '1.65',
    minHeight: '42px',
  },
  taskMeta: {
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
  employeeFooter: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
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
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '18px',
  },
  skeletonCard: {
    height: '260px',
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
  textarea: {
    minHeight: '96px',
    resize: 'vertical',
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

const TasksPage = () => {
  const { user } = useAuth();
  const { alert, showAlert } = useAlert();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    priority: 'all',
    project: 'all',
  });

  const canManageTasks = user?.role === 'admin' || user?.role === 'manager';
  const canDeleteTasks = user?.role === 'admin';

  const fetchData = useCallback(async () => {
    try {
      const requests = [api.get('/tasks')];

      if (canManageTasks) requests.push(api.get('/projects'));

      const [tasksRes, projectsRes] = await Promise.all(requests);
      setTasks(tasksRes.data);
      setProjects(projectsRes?.data || []);
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to fetch tasks', 'error');
    } finally {
      setLoading(false);
    }
  }, [canManageTasks, showAlert]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const resetForm = () => {
    setForm(defaultForm);
    setEditTask(null);
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (task) => {
    setEditTask(task);
    setForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      status: task.status,
      project: task.project?._id?.toString() || '',
      assignedTo: task.assignedTo?._id?.toString() || '',
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
    });
    setShowModal(true);
  };

  const selectedProject = useMemo(
    () => projects.find((project) => project._id.toString() === form.project),
    [projects, form.project]
  );

  const assignableUsers = useMemo(() => {
    return (selectedProject?.members || []).filter(
      (member) => member.role === 'employee' && member.isActive !== false
    );
  }, [selectedProject]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const query = filters.search.toLowerCase();
      const matchesSearch =
        task.title.toLowerCase().includes(query) ||
        task.description?.toLowerCase().includes(query) ||
        task.project?.name?.toLowerCase().includes(query) ||
        task.assignedTo?.name?.toLowerCase().includes(query);

      const matchesStatus = filters.status === 'all' || task.status === filters.status;
      const matchesPriority = filters.priority === 'all' || task.priority === filters.priority;
      const matchesProject =
        filters.project === 'all' || task.project?._id?.toString() === filters.project;

      return matchesSearch && matchesStatus && matchesPriority && matchesProject;
    });
  }, [tasks, filters]);

  const getStatusStyle = (status) => {
    const map = {
      todo: { color: '#64748b', bg: '#f1f5f9', label: 'To Do' },
      'in-progress': { color: '#0f766e', bg: '#ecfdf5', label: 'In Progress' },
      review: { color: '#b45309', bg: '#fff7ed', label: 'Review' },
      done: { color: '#15803d', bg: '#f0fdf4', label: 'Done' },
    };
    return map[status] || map.todo;
  };

  const getPriorityStyle = (priority) => {
    const map = {
      low: { color: '#15803d', bg: '#f0fdf4' },
      medium: { color: '#b45309', bg: '#fff7ed' },
      high: { color: '#dc2626', bg: '#fef2f2' },
      urgent: { color: '#be123c', bg: '#fff1f2' },
    };
    return map[priority] || map.medium;
  };

  const stats = {
    total: tasks.length,
    mine: tasks.filter((task) => task.assignedTo?._id?.toString() === user?._id?.toString()).length,
    inProgress: tasks.filter((task) => task.status === 'in-progress').length,
    done: tasks.filter((task) => task.status === 'done').length,
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editTask) {
        await api.put(`/tasks/${editTask._id}`, {
          title: form.title,
          description: form.description,
          priority: form.priority,
          status: form.status,
          assignedTo: form.assignedTo || null,
          dueDate: form.dueDate || null,
        });
        showAlert('Task updated successfully', 'success');
      } else {
        await api.post('/tasks', {
          title: form.title,
          description: form.description,
          priority: form.priority,
          status: form.status,
          project: form.project,
          assignedTo: form.assignedTo || null,
          dueDate: form.dueDate || null,
        });
        showAlert('Task created successfully', 'success');
      }

      setShowModal(false);
      resetForm();
      setLoading(true);
      fetchData();
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to save task', 'error');
    }
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;

    try {
      await api.delete(`/tasks/${taskId}`);
      showAlert('Task deleted successfully', 'success');
      setLoading(true);
      fetchData();
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to delete task', 'error');
    }
  };

  const handleEmployeeStatusUpdate = async (taskId, status) => {
    try {
      await api.put(`/tasks/${taskId}`, { status });
      setTasks((current) => current.map((task) => (task._id === taskId ? { ...task, status } : task)));
      showAlert('Task status updated', 'success');
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to update task status', 'error');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Tasks</h2>
          <p style={styles.subtitle}>
            {user?.role === 'employee'
              ? 'Track and update your assigned work'
              : 'Manage work across projects and teams'}
          </p>
        </div>
        {canManageTasks && (
          <button onClick={openCreateModal} style={styles.primaryButton}>
            + New Task
          </button>
        )}
      </div>

      <Alert alert={alert} />

      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <span style={styles.statLabel}>Total Tasks</span>
          <span style={styles.statValue}>{stats.total}</span>
        </div>
        <div style={styles.statCard}>
          <span style={styles.statLabel}>
            {user?.role === 'employee' ? 'Assigned To You' : 'In Progress'}
          </span>
          <span style={styles.statValue}>
            {user?.role === 'employee' ? stats.mine : stats.inProgress}
          </span>
        </div>
        <div style={styles.statCard}>
          <span style={styles.statLabel}>Completed</span>
          <span style={styles.statValue}>{stats.done}</span>
        </div>
      </div>

      <div style={styles.filtersCard}>
        <input
          type='text'
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          placeholder='Search tasks, projects, or assignees'
          style={{ ...styles.input, flex: 2 }}
        />
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          style={styles.select}
        >
          <option value='all'>All Statuses</option>
          <option value='todo'>To Do</option>
          <option value='in-progress'>In Progress</option>
          <option value='review'>Review</option>
          <option value='done'>Done</option>
        </select>
        <select
          value={filters.priority}
          onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
          style={styles.select}
        >
          <option value='all'>All Priorities</option>
          <option value='low'>Low</option>
          <option value='medium'>Medium</option>
          <option value='high'>High</option>
          <option value='urgent'>Urgent</option>
        </select>
        {canManageTasks && (
          <select
            value={filters.project}
            onChange={(e) => setFilters({ ...filters, project: e.target.value })}
            style={styles.select}
          >
            <option value='all'>All Projects</option>
            {projects.map((project) => (
              <option key={project._id} value={project._id.toString()}>
                {project.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {loading ? (
        <div style={styles.skeletonList}>
          {[1, 2, 3, 4].map((item) => (
            <div key={item} style={styles.skeletonCard} />
          ))}
        </div>
      ) : filteredTasks.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>+</div>
          <p style={styles.emptyTitle}>No tasks found</p>
          <p style={styles.emptySubtitle}>
            {canManageTasks
              ? 'Create a task or adjust your filters to see more work.'
              : 'Your assigned tasks will show up here.'}
          </p>
        </div>
      ) : (
        <div style={styles.taskGrid}>
          {filteredTasks.map((task) => {
            const statusStyle = getStatusStyle(task.status);
            const priorityStyle = getPriorityStyle(task.priority);
            const isOverdue =
              task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

            return (
              <div key={task._id} style={styles.taskCard}>
                <div style={styles.taskTop}>
                  <div style={styles.badgeRow}>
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
                        ...styles.badge,
                        color: priorityStyle.color,
                        backgroundColor: priorityStyle.bg,
                        textTransform: 'capitalize',
                      }}
                    >
                      {task.priority}
                    </span>
                  </div>

                  {canManageTasks && (
                    <div style={styles.cardActions}>
                      <button onClick={() => openEditModal(task)} style={styles.iconButton}>
                        Edit
                      </button>
                      {canDeleteTasks && (
                        <button
                          onClick={() => handleDelete(task._id)}
                          style={{ ...styles.iconButton, ...styles.dangerButton }}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div style={styles.taskBody}>
                  <h3 style={styles.taskTitle}>{task.title}</h3>
                  <p style={styles.taskDescription}>
                    {task.description || 'No task description provided.'}
                  </p>
                </div>

                <div style={styles.taskMeta}>
                  <div style={styles.metaRow}>
                    <span style={styles.metaLabel}>Project</span>
                    <span style={styles.metaValue}>{task.project?.name || 'No Project'}</span>
                  </div>
                  <div style={styles.metaRow}>
                    <span style={styles.metaLabel}>Assigned To</span>
                    <span style={styles.metaValue}>
                      {task.assignedTo?.name || 'Unassigned'}
                    </span>
                  </div>
                  <div style={styles.metaRow}>
                    <span style={styles.metaLabel}>Created By</span>
                    <span style={styles.metaValue}>{task.createdBy?.name || 'Unknown'}</span>
                  </div>
                  <div style={styles.metaRow}>
                    <span style={styles.metaLabel}>Due Date</span>
                    <span
                      style={{
                        ...styles.metaValue,
                        color: isOverdue ? '#ff4757' : '#17324a',
                      }}
                    >
                      {task.dueDate
                        ? new Date(task.dueDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })
                        : 'No deadline'}
                    </span>
                  </div>
                </div>

                {user?.role === 'employee' && (
                  <div style={styles.employeeFooter}>
                    <span style={styles.metaLabel}>Update Status</span>
                    <select
                      value={task.status}
                      onChange={(e) => handleEmployeeStatusUpdate(task._id, e.target.value)}
                      style={styles.select}
                    >
                      <option value='todo'>To Do</option>
                      <option value='in-progress'>In Progress</option>
                      <option value='review'>Review</option>
                      <option value='done'>Done</option>
                    </select>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>{editTask ? 'Edit Task' : 'Create Task'}</h3>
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
              <div style={styles.field}>
                <label style={styles.label}>Title</label>
                <input
                  type='text'
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  style={styles.input}
                  placeholder='e.g. Prepare stakeholder deck'
                  required
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  style={{ ...styles.input, ...styles.textarea }}
                  placeholder='Describe what needs to be done'
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Project</label>
                <select
                  value={form.project}
                  onChange={(e) =>
                    setForm({ ...form, project: e.target.value, assignedTo: '' })
                  }
                  style={{
                    ...styles.select,
                    ...(editTask
                      ? { opacity: 0.7, cursor: 'not-allowed', backgroundColor: '#f1f5f9' }
                      : {}),
                  }}
                  required
                  disabled={Boolean(editTask)}
                >
                  <option value=''>Select project</option>
                  {projects.map((project) => (
                    <option key={project._id} value={project._id.toString()}>
                      {project.name}
                    </option>
                  ))}
                </select>
                {editTask && (
                  <span style={{ fontSize: '12px', color: '#647b90' }}>
                    Project cannot be changed after a task is created.
                  </span>
                )}
              </div>

              <div style={styles.fieldRow}>
                <div style={styles.field}>
                  <label style={styles.label}>Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    style={styles.select}
                  >
                    <option value='low'>Low</option>
                    <option value='medium'>Medium</option>
                    <option value='high'>High</option>
                    <option value='urgent'>Urgent</option>
                  </select>
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    style={styles.select}
                  >
                    <option value='todo'>To Do</option>
                    <option value='in-progress'>In Progress</option>
                    <option value='review'>Review</option>
                    <option value='done'>Done</option>
                  </select>
                </div>
              </div>

              <div style={styles.fieldRow}>
                <div style={styles.field}>
                  <label style={styles.label}>Assign To</label>
                  <select
                    value={form.assignedTo}
                    onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
                    style={styles.select}
                    disabled={!form.project}
                  >
                    <option value=''>Unassigned</option>
                    {assignableUsers.map((member) => (
                      <option key={member._id} value={member._id.toString()}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Due Date</label>
                  <input
                    type='date'
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    style={styles.input}
                  />
                </div>
              </div>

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
                  {editTask ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TasksPage;
