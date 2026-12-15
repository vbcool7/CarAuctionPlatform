
import { useMutation } from "@tanstack/react-query";
import API from "../api/axiosInstance";

// subscribe
export const useSubscribe = () => {
    return useMutation({
        mutationKey: ['subscribe'],
        mutationFn: async(email) => {
            const res = await API.post('/subscribe/subscribe', {email});
            return res.data; 
        }
    });
};

// unsubscribe
export const useUnsubscribe = () => {
    return useMutation({
        mutationKey: ['unsubscribe'],
        mutationFn: async (token) => {
            const res = await API.post(`/subscribe/unsubscribe/${token}`);
            return res.data;
        }
    });
};

// confirm 
export const useConfirmSubscription = () =>
    useMutation({
        mutationFn: async (token) => (await API.post(`/subscribe/confirm/${token}`)).data,
});