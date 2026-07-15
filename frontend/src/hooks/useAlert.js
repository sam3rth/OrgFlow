import { useCallback, useEffect, useRef, useState } from 'react';

const useAlert = () => {
  const [alert, setAlert] = useState({ message: '', type: '' });
  const timeoutRef = useRef(null);

  const clearAlert = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setAlert({ message: '', type: '' });
  }, []);

  const showAlert = useCallback((message, type = 'success') => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    setAlert({ message, type });
    timeoutRef.current = setTimeout(() => {
      setAlert({ message: '', type: '' });
      timeoutRef.current = null;
    }, 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return { alert, showAlert, clearAlert };
};

export default useAlert;
