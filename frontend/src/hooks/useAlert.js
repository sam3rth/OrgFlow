import { useState } from 'react';

const useAlert = () => {
  const [alert, setAlert] = useState({ message: '', type: '' });

  const showAlert = (message, type = 'success') => {
    setAlert({ message, type });
    setTimeout(() => setAlert({ message: '', type: '' }), 3000);
  };

  const clearAlert = () => setAlert({ message: '', type: '' });

  return { alert, showAlert, clearAlert };
};

export default useAlert;