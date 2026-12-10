
import { useMutation, useQuery, keepPreviousData } from '@tanstack/react-query';
import API from '../api/axiosInstance';

// vehicle description
export const useGenerateVehicleDescription = () => {
    return useMutation({
        mutationFn: async (vehicle) => {
            const res = await API.post('/ai/vehicle-description-staff', { vehicle });
            return res.data;
        },
    });
};

// dispute summary
export const useGenerateDisputeSummary = () => {
    return useMutation({
        mutationFn: async ({ id, force = false }) => {
            const res = await API.post(`/ai/dispute-summary/${id}`, { force });
            return res.data;
        },
    });
};

// review vehicle
export const useAiVehicleReview = () => {
    return useMutation({
        mutationKey: ['aiVehicleReview'],
        mutationFn: async (id) => {
            const res = await API.post(`/ai/vehicle-review/${id}`);
            return res.data;
        },
    });
};

// AI usage stats (admin only)
export const useAiUsage = (days = 7) => {
    return useQuery({
        queryKey: ['aiUsage', days],
        queryFn: async () => {
            const res = await API.get('/ai/usage', { params: { days } });
            return res.data;
        },
        placeholderData: keepPreviousData,
    });
};

// support ticket reply draft
export const useDraftTicketReply = () => {
    return useMutation({
        mutationFn: async (id) => {
            const res = await API.post(`/ai/ticket-reply/${id}`);
            return res.data;
        },
    });
};