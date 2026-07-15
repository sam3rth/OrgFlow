import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import api from '../services/api';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [bootstrapRequired, setBootstrapRequired] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const loadBootstrapStatus = async () => {
      try {
        const { data } = await api.get('/auth/bootstrap-status');
        setBootstrapRequired(data.bootstrapRequired);
      } catch {
        setBootstrapRequired(false);
      }
    };

    loadBootstrapStatus();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();
      const { data } = await api.post('/auth/login', {
        email: normalizedEmail,
        password,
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
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <section style={styles.brandPanel}>
        <div style={styles.brandShell}>
          <div style={styles.brandMark}>OF</div>
          <p style={styles.eyebrow}>Operations workspace</p>
          <h1 style={styles.heroTitle}>Coordinate people, projects, and delivery in one calm workspace.</h1>
          <p style={styles.heroText}>
            OrgFlow is built for structured internal execution: managers stay aligned,
            employees know what to do next, and admins control access cleanly.
          </p>

          <div style={styles.highlightGrid}>
            {[
              ['Role-aware access', 'Admins, managers, and employees each see the right surface area.'],
              ['Project visibility', 'Track progress, ownership, deadlines, and member assignment.'],
              ['Operational clarity', 'Tasks move through clear workflow states without spreadsheet chaos.'],
            ].map(([title, text]) => (
              <div key={title} style={styles.highlightCard}>
                <h3 style={styles.highlightTitle}>{title}</h3>
                <p style={styles.highlightText}>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={styles.authPanel}>
        <div style={styles.authCard}>
          <div style={styles.authHeader}>
            <span style={styles.badge}>Secure sign in</span>
            <h2 style={styles.formTitle}>Welcome back</h2>
            <p style={styles.formSubtitle}>Sign in to your OrgFlow workspace</p>
          </div>

          {error && <div style={styles.errorBox}>{error}</div>}

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.field}>
              <label style={styles.label}>Work Email</label>
              <input
                type='email'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder='you@company.com'
                style={styles.input}
                required
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Password</label>
              <input
                type='password'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder='Enter your password'
                style={styles.input}
                required
              />
            </div>

            <button
              type='submit'
              style={{ ...styles.primaryButton, opacity: loading ? 0.72 : 1 }}
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div style={styles.footer}>
            {bootstrapRequired ? (
              <p style={styles.footerText}>
                First-time workspace setup is still open.{' '}
                <Link to='/register' style={styles.footerLink}>
                  Create the first admin
                </Link>
              </p>
            ) : (
              <p style={styles.footerText}>
                Need access? Ask your administrator to create your account.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

const styles = {
  page: {
    minHeight: '100vh',
    display: 'grid',
    gridTemplateColumns: '1.2fr 0.95fr',
    background:
      'radial-gradient(circle at top left, rgba(15,118,110,0.14), transparent 36%), linear-gradient(180deg, #f6fbfa 0%, #eef4f8 100%)',
  },
  brandPanel: {
    padding: '72px 64px',
    display: 'flex',
    alignItems: 'center',
  },
  brandShell: {
    maxWidth: '640px',
  },
  brandMark: {
    width: '56px',
    height: '56px',
    borderRadius: '18px',
    background: 'linear-gradient(135deg, #0f766e, #2563eb)',
    color: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '800',
    letterSpacing: '0.04em',
    marginBottom: '24px',
    boxShadow: '0 22px 44px rgba(15,118,110,0.18)',
  },
  eyebrow: {
    color: '#0f766e',
    fontWeight: '700',
    fontSize: '13px',
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    marginBottom: '16px',
  },
  heroTitle: {
    fontSize: '54px',
    lineHeight: '1.04',
    letterSpacing: '-0.04em',
    color: '#10233b',
    marginBottom: '18px',
  },
  heroText: {
    fontSize: '18px',
    lineHeight: '1.8',
    color: '#567086',
    maxWidth: '600px',
    marginBottom: '36px',
  },
  highlightGrid: {
    display: 'grid',
    gap: '14px',
  },
  highlightCard: {
    padding: '20px 22px',
    borderRadius: '20px',
    backgroundColor: 'rgba(255,255,255,0.68)',
    border: '1px solid rgba(155,175,195,0.25)',
    boxShadow: '0 18px 40px rgba(31,41,55,0.06)',
    backdropFilter: 'blur(14px)',
  },
  highlightTitle: {
    color: '#10233b',
    fontSize: '16px',
    fontWeight: '700',
    marginBottom: '6px',
  },
  highlightText: {
    color: '#5b7288',
    fontSize: '14px',
    lineHeight: '1.7',
  },
  authPanel: {
    padding: '40px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  authCard: {
    width: '100%',
    maxWidth: '460px',
    padding: '36px',
    borderRadius: '28px',
    backgroundColor: 'rgba(255,255,255,0.9)',
    border: '1px solid rgba(197,210,224,0.7)',
    boxShadow: '0 32px 80px rgba(15,23,42,0.12)',
    backdropFilter: 'blur(18px)',
  },
  authHeader: {
    marginBottom: '24px',
  },
  badge: {
    display: 'inline-flex',
    padding: '6px 12px',
    borderRadius: '999px',
    backgroundColor: '#ecfeff',
    border: '1px solid #bae6fd',
    color: '#0f766e',
    fontWeight: '700',
    fontSize: '12px',
    marginBottom: '16px',
  },
  formTitle: {
    fontSize: '32px',
    color: '#10233b',
    letterSpacing: '-0.03em',
    marginBottom: '8px',
  },
  formSubtitle: {
    color: '#667d92',
    fontSize: '15px',
    lineHeight: '1.7',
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
    gap: '18px',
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
  footer: {
    marginTop: '22px',
    paddingTop: '18px',
    borderTop: '1px solid #e2e8f0',
  },
  footerText: {
    color: '#6b8094',
    fontSize: '14px',
    lineHeight: '1.7',
  },
  footerLink: {
    color: '#2563eb',
    fontWeight: '700',
  },
};

export default LoginPage;
