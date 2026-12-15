
import { useQuery, useMutation, keepPreviousData } from '@tanstack/react-query';
import API from '../api/axiosInstance';

// --------------------------------------- Subscribers

// get subscribers
export const useGetSubscribers = ({ page = 1, limit = 10, status = '', search = '' } = {}) =>
    useQuery({
        queryKey: ['adminSubscribers', page, limit, status, search],
        queryFn: async () => {
            const params = { page, limit };
            if (status) params.status = status;
            if (search) params.search = search;
            return (await API.get('/subscribe/subscribers', { params })).data;
        },
        placeholderData: keepPreviousData,
});

// export
export const useExportSubscribers = () =>
    useMutation({
        mutationFn: async () => (await API.get('/subscribe/export', { responseType: 'blob' })).data,
        onSuccess: (blob) => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'subscribers.csv';
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
        },
});

// --------------------------------------- Digest

export const useDigestPreview = () =>
    useQuery({
        queryKey: ['adminDigestPreview'],
        queryFn: async () => (await API.get('/subscribe/digest-preview')).data,
        enabled: false,
    });

export const useSendDigestTest = () =>
    useMutation({
        mutationFn: async (email) => (await API.post('/subscribe/digest-test', { email })).data,
    });

export const useSendDigest = () =>
    useMutation({
        mutationFn: async () => (await API.post('/subscribe/digest-send')).data,
    });