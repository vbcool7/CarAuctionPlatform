
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import useAuthStore from '../store/useAuthStore';
import API from '../api/axiosInstance';

// buyer / seller header search (only own data)
export const usePanelSearch = (role, q = '') => {
    const userId = useAuthStore((s) => s.user?.id);
    return useQuery({
        queryKey: ['panelSearch', role, userId, q],
        queryFn: async () => {
            const res = await API.get(`/${role}/${role}-search`, { params: { q } });
            return res.data;
        },
        enabled: !!userId && q.length >= 2,
        staleTime: 30 * 1000,
        retry: false,
        placeholderData: keepPreviousData,
    });
};