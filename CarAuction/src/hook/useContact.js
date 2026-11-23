
import { useMutation } from '@tanstack/react-query';
import API from '../api/axiosInstance';

// contact form
export const useCreateContact = () =>
    useMutation({
        mutationKey: ['createContact'],
        mutationFn: async (payload) => {
            const res = await API.post('/contact/create-contact', payload);
            return res.data;
        },
    });

// sell car form
export const useCreateSellInquiry = () =>
    useMutation({
        mutationKey: ['createSellInquiry'],
        mutationFn: async (payload) => {
            const res = await API.post('/contact/create-sell-inquiry', payload);
            return res.data;
        },
    });

// server error 
export const getApiError = (err) => ({
    message: err?.response?.data?.message || 'Something went wrong. Please try again.',
    errors: err?.response?.data?.errors || {},
});