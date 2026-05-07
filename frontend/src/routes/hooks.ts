import { useEffect, useState } from 'react';
import api from '../api';

export const useListData = <T,>(endpoint: string) => {
  const [data, setData] = useState<T[]>([]);
  const [message, setMessage] = useState('');

  const refresh = async () => {
    const res = await api.get<T[]>(endpoint);
    setData(res.data);
  };

  useEffect(() => {
    refresh().catch((err) => setMessage(err.message));
  }, []);

  return { data, message, setMessage, refresh };
};
