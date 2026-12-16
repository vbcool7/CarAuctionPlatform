
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import API from '../api/axiosInstance';

// global search
export const useGlobalSearch = (q = '') => {
    return useQuery({
        queryKey: ['adminGlobalSearch', q],
        queryFn: async () => {
            const res = await API.get('/admin/global-search', { params: { q } });
            return res.data;
        },
        enabled: q.length >= 2,
        staleTime: 30 * 1000,
        retry: false,
        placeholderData: keepPreviousData,
    });
};