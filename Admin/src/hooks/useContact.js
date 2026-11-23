
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import API from '../api/axiosInstance';

// get all contacts
export const useGetAllContacts = (params) => {
    const clean = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
    );
    return useQuery({
        queryKey: ['admin-contacts', clean],
        queryFn: async () => {
            const res = await API.get('/contact/contacts', { params: clean });
            return res.data;
        },
        placeholderData: (prev) => prev,   
    });
};

// update contact
export const useUpdateContact = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationKey: ['updateContact'],
        mutationFn: async ({ id, ...body }) => {
            const res = await API.patch(`/contact/update-contact/${id}`, body);
            return res.data;
        },
        onSuccess: (data) => {
            toast.success(data?.message || 'Updated');
            qc.invalidateQueries({ queryKey: ['admin-contacts'] });
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || 'Failed to update');
        },
    });
};