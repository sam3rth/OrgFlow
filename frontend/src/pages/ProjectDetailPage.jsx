import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import api from '../services/api';
import Alert from '../components/Alert';
import useAlert from '../hooks/useAlert';

const ProjectDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { alert, showAlert } = useAlert();
  const [project, setProject] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [savingProject, setSavingProject] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: 'todo',
    assignedTo: '',
    dueDate: '',
  });
  const [teamSelection, setTeamSelection] = useState([]);
  const [projectStatus, setProjectStatus] = useState('active');

  const canManageProject = user?.role === 'admin' || user?.role === 'manager';

  const fetchData = useCallback(async () => {
    try {
      setLoadError('');
      const { data: projectData } = await api.get(`/projects/${id}`);
      setProject(projectData);
      setProjectStatus(projectData.status || 'active');

      const { data: tasksData } = await api.get(`/tasks/project/${id}`);
      setTasks(tasksData);

      if (canManageProject) {
        const { data: usersData } = await api.get('/users');
        setEmployees(usersData.filter((workspaceUser) => workspaceUser.role === 'employee' && workspaceUser.isActive));
      } else {
        setEmployees([]);
      }
    } catch (error) {
      setProject(null);
      const message =
        error.response?.status === 403
          ? 'You do not have access to this project.'
          : error.response?.data?.message || 'Failed to load project';
      setLoadError(message);
      showAlert(message, 'error');
    } finally {
      setLoading(false);
    }
  }, [canManageProject, id, showAlert]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const resetTaskForm = () => {
    setTaskForm({
      title: '',
      description: '',
      priority: 'medium',
      status: 'todo',
      assignedTo: '',
      dueDate: '',
    });
    setEditTask(null);
  };

  const openCreateTask = () => {
    resetTaskForm();
    setShowTaskModal(true);
  };

  const openEditTask = (task) => {
    setEditTask(task);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      status: task.status,
      assignedTo: task.assignedTo?._id?.toString() || '',
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
    });
    setShowTaskModal(true);
  };

  const openTeamModal = () => {
    setTeamSelection(project.members?.map((member) => member._id.toString()) || []);
    setShowTeamModal(true);
  };

  const handleTaskSubmit = async (event) => {
    event.preventDefault();

    try {
      if (editTask) {
        await api.put(`/tasks/${editTask._id}`, {
          ...taskForm,
          assignedTo: taskForm.assignedTo || null,
          dueDate: taskForm.dueDate || null,
        });
        showAlert('Task updated successfully', 'success');
      } else {
        await api.post('/tasks', {
          ...taskForm,
          project: id,
          assignedTo: taskForm.assignedTo || null,
          dueDate: taskForm.dueDate || null,
        });
        showAlert('Task created successfully', 'success');
      }

      setShowTaskModal(false);
      resetTaskForm();
      fetchData();
    } catch (error) {
      showAlert(error.response?.data?.message || 'Failed to save task', 'error');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;

    try {
      await api.delete(`/tasks/${taskId}`);
      showAlert('Task deleted', 'success');
      fetchData();
    } catch (error) {
      showAlert(error.response?.data?.message || 'Failed to delete task', 'error');
    }
  };

  const handleTeamSave = async () => {
    setSavingProject(true);

    try {
      await api.put(`/projects/${id}`, {
        members: teamSelection,
      });
      setShowTeamModal(false);
      showAlert('Project team updated successfully', 'success');
      fetchData();
    } catch (error) {
      showAlert(error.response?.data?.message || 'Failed to update project team', 'error');
    } finally {
      setSavingProject(false);
    }
  };

  const handleStatusSave = async () => {
    if (!project || projectStatus === project.status) return;

    setSavingProject(true);

    try {
      await api.put(`/projects/${id}`, {
        status: projectStatus,
      });
      showAlert('Project status updated successfully', 'success');
      fetchData();
    } catch (error) {
      showAlert(error.response?.data?.message || 'Failed to update project status', 'error');
    } finally {
      setSavingProject(false);
    }
  };

  const assignableEmployees = useMemo(() => {
    const members = project?.members || [];
    return members.filter((member) => member.role === 'employee' && member.isActive !== false);
  }, [project]);

  const availableEmployees = useMemo(() => {
    const managerId = project?.manager?._id?.toString();
    return employees.filter((employee) => employee._id.toString() !== managerId);
  }, [employees, project]);

  const getStatusStyle = (status) => {
    const stylesByStatus = {
      todo: { color: '#64748b', bg: '#f1f5f9' },
      'in-progress': { color: '#0f766e', bg: '#ecfdf5' },
      review: { color: '#b45309', bg: '#fff7ed' },
      done: { color: '#15803d', bg: '#f0fdf4' },
    };

    return stylesByStatus[status] || stylesByStatus.todo;
  };

  const getPriorityStyle = (priority) => {
    const stylesByPriority = {
      low: { color: '#15803d', bg: '#f0fdf4' },
      medium: { color: '#b45309', bg: '#fff7ed' },
      high: { color: '#dc2626', bg: '#fef2f2' },
      urgent: { color: '#be123c', bg: '#fff1f2' },
    };

    return stylesByPriority[priority] || stylesByPriority.medium;
  };

  const tasksByStatus = {
    todo: tasks.filter((task) => task.status === 'todo'),
    'in-progress': tasks.filter((task) => task.status === 'in-progress'),
    review: tasks.filter((task) => task.status === 'review'),
    done: tasks.filter((task) => task.status === 'done'),
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.loadingText}>Loading project...</div>
      </div>
    );
  }

  if (!project) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.loadingText}>{loadError || 'Project not found'}</div>
        <Link to='/projects' style={styles.backLink}>
          Back to projects
        </Link>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <Link to='/projects' style={styles.backLink}>
            Back to projects
          </Link>
          <h2 style={styles.title}>{project.name}</h2>
          <p style={styles.subtitle}>{project.description || 'No description added for this project yet.'}</p>
        </div>
        {(user?.role === 'admin' || user?.role === 'manager') && (
          <button onClick={openCreateTask} style={styles.createBtn}>
            New Task
          </button>
        )}
      </div>

      <Alert alert={alert} />

      <div style={styles.infoBar}>
        <div style={styles.infoItem}>
          <span style={styles.infoLabel}>Manager</span>
          <div style={styles.infoValue}>
            <div
              style={{
                ...styles.miniAvatar,
                backgroundColor: project.manager?.avatarColor || '#2563eb',
              }}
            >
              {project.manager?.name?.charAt(0).toUpperCase()}
            </div>
            <span style={styles.infoText}>{project.manager?.name || 'Unassigned'}</span>
          </div>
        </div>

        <div style={styles.infoItem}>
          <span style={styles.infoLabel}>Status</span>
          <span
            style={{
              ...styles.statusPill,
              backgroundColor:
                project.status === 'active'
                  ? '#ecfdf5'
                  : project.status === 'on-hold'
                    ? '#fff7ed'
                    : '#eff6ff',
              color:
                project.status === 'active'
                  ? '#15803d'
                  : project.status === 'on-hold'
                    ? '#b45309'
                    : '#2563eb',
            }}
          >
            {project.status}
          </span>
        </div>

        <div style={styles.infoItem}>
          <span style={styles.infoLabel}>Total Tasks</span>
          <span style={styles.infoText}>{tasks.length}</span>
        </div>

        <div style={styles.infoItem}>
          <span style={styles.infoLabel}>Project Members</span>
          <span style={styles.infoText}>{project.members?.length || 0}</span>
        </div>

        {project.deadline && (
          <div style={styles.infoItem}>
            <span style={styles.infoLabel}>Deadline</span>
            <span style={styles.infoText}>
              {new Date(project.deadline).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
          </div>
        )}
      </div>

      <div style={styles.managementGrid}>
        <div style={styles.summaryCard}>
          <div style={styles.sectionHeader}>
            <div>
              <h3 style={styles.sectionTitle}>Project Team</h3>
              <p style={styles.sectionSubtitle}>
                {canManageProject
                  ? 'Choose which employees work on this project.'
                  : 'Employees selected for this project.'}
              </p>
            </div>
            {canManageProject && (
              <button onClick={openTeamModal} style={styles.secondaryActionBtn}>
                Manage Team
              </button>
            )}
          </div>

          <div style={styles.memberList}>
            {project.members?.length ? (
              project.members.map((member) => (
                <div key={member._id} style={styles.memberCard}>
                  <div
                    style={{
                      ...styles.memberLargeAvatar,
                      backgroundColor: member.avatarColor || '#2563eb',
                    }}
                  >
                    {member.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div style={styles.memberName}>{member.name}</div>
                    <div style={styles.memberMeta}>{member.department || 'No department'}</div>
                  </div>
                </div>
              ))
            ) : (
              <div style={styles.emptyInline}>No employees have been added to this project yet.</div>
            )}
          </div>
        </div>

        <div style={styles.summaryCard}>
          <div style={styles.sectionHeader}>
            <div>
              <h3 style={styles.sectionTitle}>Progress Control</h3>
              <p style={styles.sectionSubtitle}>Managers and admins can keep the project status updated here.</p>
            </div>
          </div>

          <div style={styles.statusControl}>
            <select
              value={projectStatus}
              onChange={(event) => setProjectStatus(event.target.value)}
              style={styles.input}
              disabled={!canManageProject}
            >
              <option value='active'>Active</option>
              <option value='on-hold'>On Hold</option>
              <option value='completed'>Completed</option>
            </select>
            {canManageProject && (
              <button
                onClick={handleStatusSave}
                style={styles.primaryActionBtn}
                disabled={savingProject || projectStatus === project.status}
              >
                Save Status
              </button>
            )}
          </div>

          <div style={styles.progressNote}>
            Employees update task status, managers coordinate the team, and admins can review everything from the top.
          </div>
        </div>
      </div>

      <div style={styles.kanban}>
        {Object.entries(tasksByStatus).map(([status, statusTasks]) => {
          const statusStyle = getStatusStyle(status);
          const statusLabels = {
            todo: 'To Do',
            'in-progress': 'In Progress',
            review: 'Review',
            done: 'Done',
          };

          return (
            <div key={status} style={styles.kanbanCol}>
              <div style={styles.kanbanColHeader}>
                <div style={styles.kanbanColTitle}>
                  <span style={{ ...styles.colDot, backgroundColor: statusStyle.color }} />
                  <span style={styles.colLabel}>{statusLabels[status]}</span>
                </div>
                <span style={styles.colCount}>{statusTasks.length}</span>
              </div>

              <div style={styles.taskList}>
                {statusTasks.length === 0 ? (
                  <div style={styles.emptyCol}>No tasks</div>
                ) : (
                  statusTasks.map((task) => {
                    const priorityStyle = getPriorityStyle(task.priority);
                    const isOverdue =
                      task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

                    return (
                      <div key={task._id} style={styles.taskCard}>
                        <div style={styles.taskCardHeader}>
                          <span
                            style={{
                              ...styles.priorityBadge,
                              color: priorityStyle.color,
                              backgroundColor: priorityStyle.bg,
                            }}
                          >
                            {task.priority}
                          </span>
                          {(user?.role === 'admin' || user?.role === 'manager') && (
                            <div style={styles.taskActions}>
                              <button
                                type='button'
                                onClick={() => openEditTask(task)}
                                style={styles.taskEditBtn}
                              >
                                Edit
                              </button>
                              {user?.role === 'admin' && (
                                <button
                                  type='button'
                                  onClick={() => handleDeleteTask(task._id)}
                                  style={styles.taskDeleteBtn}
                                >
                                  Delete
                                </button>
                              )}
                            </div>
                          )}
                        </div>

                        <p style={styles.taskTitle}>{task.title}</p>
                        {task.description && <p style={styles.taskDesc}>{task.description}</p>}

                        <div style={styles.taskFooter}>
                          {task.assignedTo ? (
                            <div style={styles.assignee}>
                              <div
                                style={{
                                  ...styles.assigneeAvatar,
                                  backgroundColor: task.assignedTo.avatarColor || '#2563eb',
                                }}
                              >
                                {task.assignedTo.name?.charAt(0).toUpperCase()}
                              </div>
                              <span style={styles.assigneeName}>{task.assignedTo.name}</span>
                            </div>
                          ) : (
                            <span style={styles.unassigned}>Unassigned</span>
                          )}

                          {task.dueDate && (
                            <span
                              style={{
                                ...styles.dueDate,
                                color: isOverdue ? '#dc2626' : '#5b708b',
                              }}
                            >
                              {new Date(task.dueDate).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showTaskModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>{editTask ? 'Edit Task' : 'Create New Task'}</h3>
              <button
                onClick={() => {
                  setShowTaskModal(false);
                  resetTaskForm();
                }}
                style={styles.closeBtn}
              >
                Close
              </button>
            </div>

            <form onSubmit={handleTaskSubmit} style={styles.modalForm}>
              <div style={styles.field}>
                <label style={styles.label}>Task title</label>
                <input
                  type='text'
                  value={taskForm.title}
                  onChange={(event) => setTaskForm({ ...taskForm, title: event.target.value })}
                  style={styles.input}
                  placeholder='Design homepage mockup'
                  required
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Description</label>
                <textarea
                  value={taskForm.description}
                  onChange={(event) => setTaskForm({ ...taskForm, description: event.target.value })}
                  style={{ ...styles.input, resize: 'vertical', minHeight: '96px' }}
                  placeholder='Task details and acceptance criteria'
                />
              </div>

              <div style={styles.fieldRow}>
                <div style={styles.field}>
                  <label style={styles.label}>Priority</label>
                  <select
                    value={taskForm.priority}
                    onChange={(event) => setTaskForm({ ...taskForm, priority: event.target.value })}
                    style={styles.input}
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
                    value={taskForm.status}
                    onChange={(event) => setTaskForm({ ...taskForm, status: event.target.value })}
                    style={styles.input}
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
                  <label style={styles.label}>Assign to</label>
                  <select
                    value={taskForm.assignedTo}
                    onChange={(event) => setTaskForm({ ...taskForm, assignedTo: event.target.value })}
                    style={styles.input}
                  >
                    <option value=''>Unassigned</option>
                    {assignableEmployees.map((employee) => (
                      <option key={employee._id} value={employee._id.toString()}>
                        {employee.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={styles.field}>
                  <label style={styles.label}>Due date</label>
                  <input
                    type='date'
                    value={taskForm.dueDate}
                    onChange={(event) => setTaskForm({ ...taskForm, dueDate: event.target.value })}
                    style={styles.input}
                  />
                </div>
              </div>

              <div style={styles.modalActions}>
                <button
                  type='button'
                  onClick={() => {
                    setShowTaskModal(false);
                    resetTaskForm();
                  }}
                  style={styles.cancelBtn}
                >
                  Cancel
                </button>
                <button type='submit' style={styles.submitBtn}>
                  {editTask ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showTeamModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>Manage Project Team</h3>
              <button onClick={() => setShowTeamModal(false)} style={styles.closeBtn}>
                Close
              </button>
            </div>

            <div style={styles.teamIntro}>
              Select the employees who should work under this project. Admin can review this list, and the manager can maintain it.
            </div>

            <div style={styles.teamGrid}>
              {availableEmployees.length ? (
                availableEmployees.map((employee) => {
                  const selected = teamSelection.includes(employee._id.toString());

                  return (
                    <button
                      key={employee._id}
                      type='button'
                      onClick={() => {
                        const empId = employee._id.toString();
                        setTeamSelection((current) =>
                          current.includes(empId)
                            ? current.filter((memberId) => memberId !== empId)
                            : [...current, empId]
                        );
                      }}
                      style={{
                        ...styles.teamOption,
                        borderColor: selected ? '#2563eb' : '#d8e1ec',
                        backgroundColor: selected ? '#eff6ff' : '#ffffff',
                      }}
                    >
                      <div
                        style={{
                          ...styles.teamAvatar,
                          backgroundColor: employee.avatarColor || '#2563eb',
                        }}
                      >
                        {employee.name?.charAt(0).toUpperCase()}
                      </div>
                      <div style={styles.teamText}>
                        <div style={styles.teamName}>{employee.name}</div>
                        <div style={styles.teamDept}>{employee.department || 'No department'}</div>
                      </div>
                    </button>
                  );
                })
              ) : (
                <div style={styles.emptyInline}>No active employees are available to add.</div>
              )}
            </div>

            <div style={styles.modalActions}>
              <button type='button' onClick={() => setShowTeamModal(false)} style={styles.cancelBtn}>
                Cancel
              </button>
              <button type='button' onClick={handleTeamSave} style={styles.submitBtn} disabled={savingProject}>
                Save Team
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: '40px',
    maxWidth: '1400px',
    margin: '0 auto',
    animation: 'fadeIn 0.4s ease forwards',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
    gap: '16px',
  },
  loadingText: {
    fontSize: '16px',
    color: '#5b708b',
    fontWeight: '600',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '20px',
    marginBottom: '28px',
  },
  backLink: {
    display: 'inline-block',
    fontSize: '13px',
    color: '#2563eb',
    fontWeight: '700',
    marginBottom: '12px',
    textDecoration: 'none',
  },
  title: {
    fontSize: '30px',
    fontWeight: '700',
    color: '#10233b',
    marginBottom: '8px',
    letterSpacing: '-0.04em',
  },
  subtitle: {
    fontSize: '14px',
    color: '#5b708b',
    maxWidth: '760px',
  },
  createBtn: {
    padding: '12px 20px',
    background: 'linear-gradient(135deg, #2563eb, #0f766e)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '14px',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
    flexShrink: 0,
    boxShadow: '0 18px 30px rgba(37, 99, 235, 0.18)',
  },
  infoBar: {
    display: 'flex',
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    borderRadius: '20px',
    border: '1px solid rgba(148, 163, 184, 0.18)',
    boxShadow: '0 24px 48px rgba(15, 23, 42, 0.08)',
    padding: '18px 24px',
    marginBottom: '24px',
    flexWrap: 'wrap',
    gap: '24px',
  },
  infoItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  infoLabel: {
    fontSize: '11px',
    color: '#6b7f97',
    fontWeight: '700',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
  },
  infoValue: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  infoText: {
    fontSize: '13px',
    color: '#10233b',
    fontWeight: '600',
  },
  statusPill: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '6px 12px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  miniAvatar: {
    width: '26px',
    height: '26px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '11px',
    fontWeight: '700',
    color: '#ffffff',
  },
  managementGrid: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1.3fr) minmax(280px, 0.8fr)',
    gap: '20px',
    marginBottom: '24px',
  },
  summaryCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    borderRadius: '20px',
    border: '1px solid rgba(148, 163, 184, 0.18)',
    boxShadow: '0 24px 48px rgba(15, 23, 42, 0.08)',
    padding: '22px',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '16px',
    marginBottom: '18px',
  },
  sectionTitle: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#10233b',
    marginBottom: '6px',
  },
  sectionSubtitle: {
    fontSize: '13px',
    color: '#6b7f97',
    lineHeight: 1.5,
  },
  secondaryActionBtn: {
    padding: '10px 14px',
    backgroundColor: '#eff6ff',
    border: '1px solid #bfdbfe',
    borderRadius: '12px',
    color: '#2563eb',
    fontSize: '13px',
    fontWeight: '700',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
  memberList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '12px',
  },
  memberCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '14px',
    borderRadius: '16px',
    backgroundColor: '#f8fbff',
    border: '1px solid #e2e8f0',
  },
  memberLargeAvatar: {
    width: '40px',
    height: '40px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    fontWeight: '700',
    color: '#ffffff',
    flexShrink: 0,
  },
  memberName: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#10233b',
    marginBottom: '4px',
  },
  memberMeta: {
    fontSize: '12px',
    color: '#5b708b',
  },
  emptyInline: {
    padding: '18px',
    borderRadius: '14px',
    backgroundColor: '#f8fbff',
    border: '1px dashed #d8e1ec',
    color: '#6b7f97',
    fontSize: '13px',
  },
  statusControl: {
    display: 'grid',
    gridTemplateColumns: '1fr auto',
    gap: '12px',
    alignItems: 'center',
  },
  progressNote: {
    marginTop: '16px',
    padding: '14px',
    borderRadius: '14px',
    backgroundColor: '#f8fbff',
    border: '1px solid #e2e8f0',
    color: '#5b708b',
    fontSize: '13px',
    lineHeight: 1.55,
  },
  primaryActionBtn: {
    padding: '12px 16px',
    background: 'linear-gradient(135deg, #2563eb, #0f766e)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '14px',
    fontSize: '13px',
    fontWeight: '700',
    cursor: 'pointer',
  },
  kanban: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    gap: '16px',
    alignItems: 'start',
  },
  kanbanCol: {
    backgroundColor: 'rgba(255, 255, 255, 0.82)',
    borderRadius: '20px',
    padding: '16px',
    border: '1px solid rgba(148, 163, 184, 0.18)',
    boxShadow: '0 22px 42px rgba(15, 23, 42, 0.06)',
    minWidth: 0,
  },
  kanbanColHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  kanbanColTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  colDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    flexShrink: 0,
  },
  colLabel: {
    fontSize: '13px',
    fontWeight: '700',
    color: '#10233b',
  },
  colCount: {
    minWidth: '24px',
    height: '24px',
    padding: '0 8px',
    backgroundColor: '#f8fbff',
    border: '1px solid #dbeafe',
    borderRadius: '999px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    color: '#2563eb',
    fontWeight: '700',
  },
  taskList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  emptyCol: {
    textAlign: 'center',
    padding: '24px 12px',
    fontSize: '13px',
    color: '#6b7f97',
  },
  taskCard: {
    backgroundColor: '#f8fbff',
    borderRadius: '16px',
    padding: '12px',
    border: '1px solid #e2e8f0',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    minWidth: 0,
    width: '100%',
    boxSizing: 'border-box',
    overflow: 'hidden',
  },
  taskCardHeader: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '8px',
    width: '100%',
  },
  priorityBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4px 10px',
    borderRadius: '999px',
    fontSize: '11px',
    fontWeight: '700',
    textTransform: 'capitalize',
    lineHeight: 1.2,
  },
  taskActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    width: '100%',
  },
  taskEditBtn: {
    flex: 1,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '6px 8px',
    backgroundColor: '#ffffff',
    border: '1px solid #d8e1ec',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '11px',
    fontWeight: '600',
    color: '#28415c',
    boxSizing: 'border-box',
  },
  taskDeleteBtn: {
    flex: 1,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '6px 8px',
    backgroundColor: '#ffffff',
    border: '1px solid #fca5a5',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '11px',
    fontWeight: '600',
    color: '#dc2626',
    boxSizing: 'border-box',
  },
  taskTitle: {
    fontSize: '13px',
    fontWeight: '700',
    color: '#10233b',
    lineHeight: '1.4',
    wordBreak: 'break-word',
  },
  taskDesc: {
    fontSize: '12px',
    color: '#5b708b',
    lineHeight: '1.5',
    wordBreak: 'break-word',
  },
  taskFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '8px',
    marginTop: '2px',
  },
  assignee: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  assigneeAvatar: {
    width: '22px',
    height: '22px',
    borderRadius: '7px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '10px',
    fontWeight: '700',
    color: '#ffffff',
  },
  assigneeName: {
    fontSize: '12px',
    color: '#28415c',
    fontWeight: '600',
  },
  unassigned: {
    fontSize: '12px',
    color: '#6b7f97',
  },
  dueDate: {
    fontSize: '11px',
    fontWeight: '700',
  },
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.28)',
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
    maxWidth: '620px',
    border: '1px solid #d8e1ec',
    boxShadow: '0 32px 64px rgba(15, 23, 42, 0.16)',
    animation: 'fadeIn 0.3s ease forwards',
    maxHeight: '90vh',
    overflowY: 'auto',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '24px',
  },
  modalTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#10233b',
  },
  closeBtn: {
    padding: '8px 12px',
    backgroundColor: '#f8fafc',
    border: '1px solid #d8e1ec',
    borderRadius: '10px',
    color: '#5b708b',
    fontSize: '12px',
    fontWeight: '700',
    cursor: 'pointer',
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
  modalActions: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
    marginTop: '8px',
  },
  cancelBtn: {
    padding: '11px 18px',
    backgroundColor: '#f8fafc',
    color: '#5b708b',
    border: '1px solid #d8e1ec',
    borderRadius: '12px',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
  },
  submitBtn: {
    padding: '11px 22px',
    background: 'linear-gradient(135deg, #2563eb, #0f766e)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '12px',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
    boxShadow: '0 18px 30px rgba(37, 99, 235, 0.18)',
  },
  teamIntro: {
    marginBottom: '18px',
    padding: '14px',
    borderRadius: '14px',
    backgroundColor: '#f8fbff',
    border: '1px solid #e2e8f0',
    color: '#5b708b',
    fontSize: '13px',
    lineHeight: 1.55,
  },
  teamGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '12px',
  },
  teamOption: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '14px',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderRadius: '16px',
    cursor: 'pointer',
    textAlign: 'left',
    width: '100%',
    boxSizing: 'border-box',
  },
  teamAvatar: {
    width: '38px',
    height: '38px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#ffffff',
    fontSize: '13px',
    fontWeight: '700',
    flexShrink: 0,
  },
  teamText: {
    minWidth: 0,
  },
  teamName: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#10233b',
    marginBottom: '4px',
  },
  teamDept: {
    fontSize: '12px',
    color: '#5b708b',
  },
};

export default ProjectDetailPage;
