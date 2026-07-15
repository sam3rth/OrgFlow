const Alert = ({ alert }) => {
  if (!alert.message) return null;

  const isSuccess = alert.type === 'success';

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '14px 18px',
        borderRadius: '14px',
        fontSize: '14px',
        fontWeight: '600',
        marginBottom: '24px',
        backgroundColor: isSuccess ? '#ecfdf3' : '#fff1f2',
        border: `1px solid ${isSuccess ? '#bbf7d0' : '#fecdd3'}`,
        color: isSuccess ? '#15803d' : '#be123c',
        animation: 'fadeIn 0.3s ease forwards',
      }}
    >
      <span>{isSuccess ? 'OK' : '!'}</span>
      {alert.message}
    </div>
  );
};

export default Alert;
