
import { useMutation } from '@tanstack/react-query';
import API from '../api/axiosInstance';

export const plainTextToEditorHtml = (text = '') => {
    return text
        .split(/\n\s*\n/)
        .map((para) => para.trim())
        .filter(Boolean)
        .map((para) => `<p>${para.replace(/\n/g, '<br>')}</p>`)
        .join('');
};

// generate vehicle listing description with AI
export const useGenerateVehicleDescription = () => {
    return useMutation({
        mutationFn: async (vehicleData) => {
            const res = await API.post('/ai/vehicle-description', {
                vehicle: vehicleData,
            });
            return res.data;
        },
    });
};

// suggest dis cate
export const useSuggestDisputeCategory = () => {
    return useMutation({
        mutationFn: async ({ description, as }) => {
            const res = await API.post('/ai/dispute-category', { description, as });
            return res.data;
        },
    });
};

// guest bhi use karta hai, isliye koi login check nahi
export const useVehicleChat = () => {
    return useMutation({
        mutationFn: async ({ id, message, history }) => {
            const res = await API.post(`/ai/vehicle-chat/${id}`, { message, history }, { timeout: 20000 });
            return res.data;
        },
    });
};

export const useSmartSearch = () =>
    useMutation({
        mutationFn: async (q) => (await API.post('/ai/search-filters', { q })).data,
});

// guest help chat bot
export const useHelpChat = () => {
    return useMutation({
        mutationFn: async ({ message, history }) => {
            const res = await API.post('/ai/help-chat', { message, history }, { timeout: 20000 });
            return res.data;
        },
    });
};

// compare vehicles
export const useCompareSummary = () => {
    return useMutation({
        mutationFn: async ({ ids }) => {
            const res = await API.post('/ai/compare', { ids }, { timeout: 20000 });
            return res.data;
        },
    });
};