import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import api from '../services/api';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    department: '',
    bootstrapSecret: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [bootstrapRequired, setBootstrapRequired] = useState(true);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const loadBootstrapStatus = async () => {
      try {
        const { data } = await api.get('/auth/bootstrap-status');
        setBootstrapRequired(data.bootstrapRequired);
        if (!data.bootstrapRequired) {
          navigate('/login', { replace: true });
        }
      } catch {
        setError('Unable to verify workspace setup right now.');
      }
    };

    loadBootstrapStatus();
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password.length < 8) {
      return setError('Password must be at least 8 characters');
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/bootstrap-admin', {
        ...formData,
        email: formData.email.trim().toLowerCase(),
      });

      login(
        {
          _id: data._id,
          name: data.name,
          email: data.email,
          role: data.role,
          department: data.department,
          avatarColor: data.avatarColor,
        },
        data.token
      );

      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Workspace setup failed');
    } finally {
      setLoading(false);
    }
  };

  if (!bootstrapRequired) {
    return null;
  }

  return (
    <div style={styles.page}>
      <section style={styles.infoPanel}>
        <div style={styles.infoCard}>
          <span style={styles.tag}>Workspace bootstrap</span>
          <h1 style={styles.title}>Create the first administrator for OrgFlow.</h1>
          <p style={styles.text}>
            This screen is available only until the first admin is created.
            After setup, all future accounts must be created and managed from inside the app.
          </p>

          <div style={styles.callout}>
            <h3 style={styles.calloutTitle}>Before you continue</h3>
            <ul style={styles.list}>
              <li>Use a company-owned email account.</li>
              <li>Choose a strong password with at least 8 characters.</li>
              <li>Keep the bootstrap secret restricted to trusted operators.</li>
            </ul>
          </div>
        </div>
      </section>

      <section style={styles.formPanel}>
        <div style={styles.formCard}>
          <h2 style={styles.formTitle}>Initialize workspace</h2>
          <p style={styles.formSubtitle}>Create the first administrator account</p>

          {error && <div style={styles.errorBox}>{error}</div>}

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.field}>
              <label style={styles.label}>Full Name</label>
              <input
                type='text'
                name='name'
                value={formData.name}
                onChange={handleChange}
                placeholder='Operations lead or admin owner'
                style={styles.input}
                required
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Admin Email</label>
              <input
                type='email'
                name='email'
                value={formData.email}
                onChange={handleChange}
                placeholder='owner@company.com'
                style={styles.input}
                required
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Department</label>
              <input
                type='text'
                name='department'
                value={formData.department}
                onChange={handleChange}
                placeholder='Operations, Engineering, Leadership'
                style={styles.input}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Bootstrap Secret</label>
              <input
                type='password'
                name='bootstrapSecret'
                value={formData.bootstrapSecret}
                onChange={handleChange}
                placeholder='Shared setup secret'
                style={styles.input}
                required
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Password</label>
              <input
                type='password'
                name='password'
                value={formData.password}
                onChange={handleChange}
                placeholder='At least 8 characters'
                style={styles.input}
                required
              />
            </div>

            <button
              type='submit'
              style={{ ...styles.primaryButton, opacity: loading ? 0.72 : 1 }}
              disabled={loading}
            >
              {loading ? 'Creating admin...' : 'Create First Admin'}
            </button>
          </form>

          <p style={styles.footerText}>
            Already set up the workspace?{' '}
            <Link to='/login' style={styles.footerLink}>
              Return to login
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
};

const styles = {
  page: {
    minHeight: '100vh',
    display: 'grid',
    gridTemplateColumns: '1.05fr 0.95fr',
    background:
      'linear-gradient(180deg, #f8fbfd 0%, #eef4f8 100%)',
  },
  infoPanel: {
    padding: '64px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCard: {
    maxWidth: '560px',
  },
  tag: {
    display: 'inline-flex',
    padding: '6px 12px',
    borderRadius: '999px',
    backgroundColor: '#dcfce7',
    color: '#166534',
    fontSize: '12px',
    fontWeight: '700',
    marginBottom: '18px',
  },
  title: {
    fontSize: '48px',
    lineHeight: '1.08',
    letterSpacing: '-0.04em',
    color: '#10233b',
    marginBottom: '16px',
  },
  text: {
    color: '#5b7288',
    fontSize: '17px',
    lineHeight: '1.8',
    marginBottom: '28px',
  },
  callout: {
    padding: '22px 24px',
    borderRadius: '22px',
    backgroundColor: '#ffffff',
    border: '1px solid #dde7f0',
    boxShadow: '0 22px 48px rgba(15,23,42,0.08)',
  },
  calloutTitle: {
    color: '#10233b',
    fontSize: '16px',
    fontWeight: '700',
    marginBottom: '12px',
  },
  list: {
    paddingLeft: '18px',
    color: '#61788d',
    lineHeight: '1.9',
    fontSize: '14px',
  },
  formPanel: {
    padding: '40px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  formCard: {
    width: '100%',
    maxWidth: '470px',
    padding: '36px',
    borderRadius: '28px',
    backgroundColor: '#ffffff',
    border: '1px solid #dde7f0',
    boxShadow: '0 32px 80px rgba(15,23,42,0.12)',
  },
  formTitle: {
    fontSize: '30px',
    color: '#10233b',
    letterSpacing: '-0.03em',
    marginBottom: '8px',
  },
  formSubtitle: {
    color: '#667d92',
    fontSize: '15px',
    marginBottom: '24px',
  },
  errorBox: {
    padding: '12px 14px',
    borderRadius: '14px',
    backgroundColor: '#fff1f2',
    border: '1px solid #fecdd3',
    color: '#be123c',
    fontSize: '14px',
    marginBottom: '18px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    color: '#1f3a52',
    fontSize: '13px',
    fontWeight: '700',
  },
  input: {
    width: '100%',
    padding: '15px 16px',
    borderRadius: '16px',
    border: '1px solid #d6e1ec',
    backgroundColor: '#f8fbfd',
    color: '#17324a',
    fontSize: '15px',
    outline: 'none',
    boxSizing: 'border-box',
  },
  primaryButton: {
    marginTop: '6px',
    padding: '15px 18px',
    borderRadius: '16px',
    border: 'none',
    background: 'linear-gradient(135deg, #0f766e, #2563eb)',
    color: '#ffffff',
    fontSize: '15px',
    fontWeight: '700',
    boxShadow: '0 18px 36px rgba(37,99,235,0.2)',
  },
  footerText: {
    marginTop: '20px',
    color: '#6b8094',
    fontSize: '14px',
  },
  footerLink: {
    color: '#2563eb',
    fontWeight: '700',
  },
};

export default RegisterPage;
