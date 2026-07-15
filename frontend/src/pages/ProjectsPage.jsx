import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import api from '../services/api';
import Alert from '../components/Alert';
import useAlert from '../hooks/useAlert';

const ProjectsPage = () => {
  const { user } = useAuth();
  const { alert, showAlert } = useAlert();
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProject, setEditProject] = useState(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    manager: '',
    members: [],
    deadline: '',
    status: 'active',
  });

  const fetchData = useCallback(async () => {
    try {
      const { data: projectsData } = await api.get('/projects');
      setProjects(projectsData);
      if (user?.role === 'admin') {
        const { data: usersData } = await api.get('/users');
        setEmployees(usersData);
      }
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to fetch data', 'error');
    } finally {
      setLoading(false);
    }
  }, [showAlert, user?.role]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const resetForm = () => {
    setForm({
      name: '',
      description: '',
      manager: '',
      members: [],
      deadline: '',
      status: 'active',
    });
    setEditProject(null);
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (project) => {
    setEditProject(project);
    setForm({
      name: project.name,
      description: project.description || '',
      manager: project.manager?._id?.toString() || '',
      members: project.members?.map((m) => m._id.toString()) || [],
      deadline: project.deadline ? new Date(project.deadline).toISOString().split('T')[0] : '',
      status: project.status,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: form.name,
        description: form.description,
        manager: form.manager,
        deadline: form.deadline || null,
        status: form.status,
      };

      // Keep existing members on edit; assign people from the project page.
      if (editProject) {
        payload.members = form.members;
        await api.put(`/projects/${editProject._id}`, payload);
        showAlert('Project updated successfully', 'success');
      } else {
        await api.post('/projects', payload);
        showAlert('Project created. Open it to assign the team.', 'success');
      }
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to save project', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project and all its tasks?')) return;

    try {
      await api.delete(`/projects/${id}`);
      showAlert('Project deleted successfully', 'success');
      fetchData();
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to delete project', 'error');
    }
  };

  const getStatusStyle = (status) => {
    const map = {
      active: { color: '#15803d', bg: '#ecfdf3', border: '#bbf7d0' },
      'on-hold': { color: '#b45309', bg: '#fff7ed', border: '#fed7aa' },
      completed: { color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
    };
    return map[status] || map.active;
  };

  const managers = employees.filter((employee) => employee.role === 'manager');

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Projects</h2>
          <p style={styles.subtitle}>
            {projects.length} project{projects.length !== 1 ? 's' : ''} in your workspace
          </p>
        </div>
        {user?.role === 'admin' && (
          <button onClick={openCreateModal} style={styles.primaryButton}>
            + New Project
          </button>
        )}
      </div>

      <Alert alert={alert} />

      {loading ? (
        <div style={styles.skeletonGrid}>
          {[1, 2, 3].map((i) => (
            <div key={i} style={styles.skeletonCard} />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>PJ</div>
          <p style={styles.emptyTitle}>No projects yet</p>
          <p style={styles.emptySubtitle}>
            {user?.role === 'admin'
              ? 'Create your first project to start assigning work.'
              : 'No projects have been assigned to you yet.'}
          </p>
        </div>
      ) : (
        <div style={styles.projectGrid}>
          {projects.map((project) => {
            const statusStyle = getStatusStyle(project.status);
            const isOverdue =
              project.deadline &&
              new Date(project.deadline) < new Date() &&
              project.status !== 'completed';

            return (
              <div key={project._id} style={styles.projectCard}>
                <div style={styles.projectCardTop}>
                  <div style={styles.projectIconWrap}>PJ</div>
                  <span
                    style={{
                      ...styles.statusBadge,
                      color: statusStyle.color,
                      backgroundColor: statusStyle.bg,
                      border: `1px solid ${statusStyle.border}`,
                    }}
                  >
                    {project.status}
                  </span>
                </div>

                <h3 style={styles.projectName}>{project.name}</h3>
                <p style={styles.projectDesc}>
                  {project.description || 'No description provided'}
                </p>

                <div style={styles.projectMeta}>
                  <div style={styles.metaItem}>
                    <span style={styles.metaLabel}>Manager</span>
                    <div style={styles.metaValue}>
                      <div
                        style={{
                          ...styles.miniAvatar,
                          backgroundColor: project.manager?.avatarColor || '#2563eb',
                        }}
                      >
                        {project.manager?.name?.charAt(0).toUpperCase() || '?'}
                      </div>
                      <span style={styles.metaText}>{project.manager?.name || 'Unassigned'}</span>
                    </div>
                  </div>

                  <div style={styles.metaItem}>
                    <span style={styles.metaLabel}>Members</span>
                    <div style={styles.memberAvatars}>
                      {project.members?.slice(0, 3).map((member) => (
                        <div
                          key={member._id}
                          style={{
                            ...styles.memberAvatar,
                            backgroundColor: member.avatarColor || '#2563eb',
                          }}
                          title={member.name}
                        >
                          {member.name?.charAt(0).toUpperCase()}
                        </div>
                      ))}
                      {project.members?.length > 3 && (
                        <div style={styles.memberMore}>+{project.members.length - 3}</div>
                      )}
                      {project.members?.length === 0 && (
                        <span style={styles.metaText}>No members</span>
                      )}
                    </div>
                  </div>

                  {project.deadline && (
                    <div style={styles.metaItem}>
                      <span style={styles.metaLabel}>Deadline</span>
                      <span
                        style={{
                          ...styles.metaText,
                          color: isOverdue ? '#dc2626' : '#5f7489',
                          fontWeight: isOverdue ? '700' : '500',
                        }}
                      >
                        {new Date(project.deadline).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  )}
                </div>

                <div style={styles.projectActions}>
                  <Link to={`/projects/${project._id}`} style={styles.viewBtn}>
                    View Details
                  </Link>
                  {user?.role === 'admin' && (
                    <>
                      <button onClick={() => openEditModal(project)} style={styles.editBtn}>
                        Edit
                      </button>
                      <button onClick={() => handleDelete(project._id)} style={styles.deleteBtn}>
                        Delete
                      </button>
                    </>
                  )}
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
              <h3 style={styles.modalTitle}>
                {editProject ? 'Edit Project' : 'Create New Project'}
              </h3>
              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                style={styles.closeBtn}
              >
                X
              </button>
            </div>

            <form onSubmit={handleSubmit} style={styles.modalForm}>
              <div style={styles.field}>
                <label style={styles.label}>Project Name *</label>
                <input
                  type='text'
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  style={styles.input}
                  placeholder='e.g. Website redesign'
                  required
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  style={{ ...styles.input, ...styles.textarea }}
                  placeholder='What is this project about?'
                  rows={3}
                />
              </div>

              <div style={styles.fieldRow}>
                <div style={styles.field}>
                  <label style={styles.label}>Assign Manager *</label>
                  <select
                    value={form.manager}
                    onChange={(e) => setForm({ ...form, manager: e.target.value })}
                    style={styles.input}
                    required
                  >
                    <option value=''>Select manager</option>
                    {managers.map((manager) => (
                      <option key={manager._id} value={manager._id.toString()}>
                        {manager.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={styles.field}>
                  <label style={styles.label}>Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    style={styles.input}
                  >
                    <option value='active'>Active</option>
                    <option value='on-hold'>On Hold</option>
                    <option value='completed'>Completed</option>
                  </select>
                </div>
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Deadline</label>
                <input
                  type='date'
                  value={form.deadline}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                  style={styles.input}
                />
              </div>

              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: '12px',
                  backgroundColor: '#f8fbff',
                  border: '1px solid #e2e8f0',
                  color: '#5b708b',
                  fontSize: '13px',
                  lineHeight: 1.5,
                }}
              >
                Assign employees from the project page after creation using Manage Team.
              </div>

              <div style={styles.modalActions}>
                <button
                  type='button'
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  style={styles.cancelBtn}
                >
                  Cancel
                </button>
                <button type='submit' style={styles.primaryButton}>
                  {editProject ? 'Save Changes' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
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
    marginBottom: '32px',
  },
  title: {
    fontSize: '30px',
    fontWeight: '700',
    color: '#10233b',
    marginBottom: '4px',
    letterSpacing: '-0.05em',
  },
  subtitle: {
    fontSize: '14px',
    color: '#647b90',
  },
  primaryButton: {
    padding: '11px 20px',
    background: 'linear-gradient(135deg, #0f766e, #2563eb)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '14px',
    fontSize: '14px',
    fontWeight: '700',
  },
  skeletonGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '20px',
  },
  skeletonCard: {
    height: '280px',
    backgroundColor: '#e8eef5',
    borderRadius: '16px',
    animation: 'pulse 1.5s ease infinite',
  },
  emptyState: {
    textAlign: 'center',
    padding: '80px 40px',
    backgroundColor: '#ffffff',
    borderRadius: '20px',
    border: '1px solid #dbe5ee',
  },
  emptyIcon: {
    width: '58px',
    height: '58px',
    margin: '0 auto 16px auto',
    borderRadius: '18px',
    backgroundColor: '#eef6ff',
    color: '#2563eb',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '800',
  },
  emptyTitle: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#10233b',
    marginBottom: '8px',
  },
  emptySubtitle: {
    fontSize: '14px',
    color: '#5f7489',
  },
  projectGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
    gap: '20px',
  },
  projectCard: {
    backgroundColor: '#ffffff',
    borderRadius: '20px',
    padding: '24px',
    border: '1px solid #dbe5ee',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    boxShadow: '0 20px 40px rgba(15,23,42,0.06)',
  },
  projectCardTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  projectIconWrap: {
    width: '44px',
    height: '44px',
    backgroundColor: '#eef6ff',
    color: '#2563eb',
    borderRadius: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: '800',
  },
  statusBadge: {
    padding: '5px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  projectName: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#10233b',
  },
  projectDesc: {
    fontSize: '13px',
    color: '#5f7489',
    lineHeight: '1.7',
  },
  projectMeta: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    padding: '16px',
    backgroundColor: '#f7fafc',
    borderRadius: '14px',
    border: '1px solid #e2e8f0',
  },
  metaItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaLabel: {
    fontSize: '12px',
    color: '#7b90a2',
    fontWeight: '600',
  },
  metaValue: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  metaText: {
    fontSize: '13px',
    color: '#5f7489',
    fontWeight: '500',
  },
  miniAvatar: {
    width: '24px',
    height: '24px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '11px',
    fontWeight: '700',
    color: '#ffffff',
  },
  memberAvatars: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  memberAvatar: {
    width: '24px',
    height: '24px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '11px',
    fontWeight: '700',
    color: '#ffffff',
  },
  memberMore: {
    width: '24px',
    height: '24px',
    borderRadius: '8px',
    backgroundColor: '#ffffff',
    border: '1px solid #dbe5ee',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '10px',
    color: '#647b90',
    fontWeight: '700',
  },
  projectActions: {
    display: 'flex',
    gap: '8px',
    marginTop: '4px',
  },
  viewBtn: {
    flex: 1,
    padding: '10px 16px',
    backgroundColor: '#eef6ff',
    color: '#2563eb',
    border: '1px solid #bfdbfe',
    borderRadius: '12px',
    fontSize: '13px',
    fontWeight: '700',
    textAlign: 'center',
    textDecoration: 'none',
  },
  editBtn: {
    padding: '10px 16px',
    backgroundColor: '#fff7ed',
    color: '#b45309',
    border: '1px solid #fed7aa',
    borderRadius: '12px',
    fontSize: '13px',
    fontWeight: '700',
  },
  deleteBtn: {
    padding: '10px 16px',
    backgroundColor: '#fff1f2',
    color: '#be123c',
    border: '1px solid #fecdd3',
    borderRadius: '12px',
    fontSize: '13px',
    fontWeight: '700',
  },
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(148,163,184,0.28)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    backdropFilter: 'blur(8px)',
    padding: '20px',
  },
  modal: {
    backgroundColor: '#ffffff',
    borderRadius: '24px',
    padding: '32px',
    width: '100%',
    maxWidth: '560px',
    border: '1px solid #dbe5ee',
    boxShadow: '0 30px 80px rgba(15,23,42,0.14)',
    animation: 'fadeIn 0.3s ease forwards',
    maxHeight: '90vh',
    overflowY: 'auto',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '28px',
  },
  modalTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#10233b',
  },
  closeBtn: {
    width: '34px',
    height: '34px',
    backgroundColor: '#f8fbfd',
    border: '1px solid #dbe5ee',
    borderRadius: '12px',
    color: '#647b90',
    fontSize: '12px',
    fontWeight: '700',
  },
  modalForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  fieldRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '13px',
    fontWeight: '700',
    color: '#365066',
  },
  input: {
    padding: '12px 16px',
    backgroundColor: '#f8fbfd',
    border: '1px solid #d6e1ec',
    borderRadius: '14px',
    color: '#17324a',
    fontSize: '14px',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  },
  textarea: {
    resize: 'vertical',
    minHeight: '80px',
  },
  modalActions: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
    marginTop: '8px',
  },
  cancelBtn: {
    padding: '10px 20px',
    backgroundColor: '#ffffff',
    color: '#4d6479',
    border: '1px solid #dbe5ee',
    borderRadius: '14px',
    fontSize: '14px',
    fontWeight: '700',
  },
};

export default ProjectsPage;
