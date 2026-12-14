
import { useMutation, useQueryClient, useQueries, keepPreviousData } from '@tanstack/react-query';
import { useQuery } from '@tanstack/react-query';
import { toast } from "react-toastify";
import API from '../api/axiosInstance';

// =========================== SELLER SIDE

// add vehicle
export const useDecodeVin = () => {
    return useMutation({
        mutationKey: ['decodeVin'],
        mutationFn: async (vin) => {
            const res = await API.get(`/vehicle/decode-vin/${vin}`);
            return res.data;
        },
        onError: () => {
            toast.error('VIN decode request failed');
        }
    });
};

export const useAddVehicle = () => {
    return useMutation({
        mutationKey: ['addVehicle'],
        mutationFn: async (vehicleData) => {
            const res = await API.post('/vehicle/add-vehicle', vehicleData);
            return res.data;
        },
        onError: (error) => {
            const message = error?.response?.data?.message || 'Failed to create listing';
            toast.error(message);
        },
        onSuccess: (data) => {
            toast.success(data.message || 'Vehicle listed successfully');
        }
    });
};

// edit vehicle
export const useSellerEditVehicle = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, formData }) => {
            const res = await API.patch(`/vehicle/seller-edit-vehicle/${id}`, formData);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sellerVehicles'] });
            queryClient.invalidateQueries({ queryKey: ['vehicleDetail'] });
            queryClient.invalidateQueries({ queryKey: ['myAuctions'] });
        },
    });
};

// vehicle stats
export const useVehicleStats = () => {
    return useQuery({
        queryKey: ['vehicleStats'],
        queryFn: async () => {
            const res = await API.get('/vehicle/get-vehicle-stats');
            return res.data;
        }
    });
};

// all seller vehicles
export const useSellerVehicles = ({ page = 1, limit = 10, search = '', status = 'all', auctionType = 'all', sortBy = 'newest' } = {}) => {
    return useQuery({
        queryKey: ['sellerVehicles', page, limit, search, status, auctionType, sortBy],
        queryFn: async () => {
            const params = new URLSearchParams({ page, limit, sortBy });

            if (search.trim()) params.append('search', search.trim());
            if (status !== 'all') params.append('status', status);
            if (auctionType !== 'all') params.append('auctionType', auctionType);

            const res = await API.get(`/vehicle/get-my-vehicles?${params.toString()}`);
            return res.data;
        },
        placeholderData: keepPreviousData,
    });
};

// get vehicle
export const useVehicleDetail = (id) => {
    return useQuery({
        queryKey: ['vehicleDetail', id],
        queryFn: async () => {
            const res = await API.get(`/vehicle/get-vehicle-detail/${id}`);
            return res.data;
        },
        enabled: !!id,
    });
};

// =========================== PUBLIC

// get categories
export const useGetCategoryCounts = () => {
    return useQuery({
        queryKey: ['categoryCounts'],
        queryFn: async () => {
            const res = await API.get('/vehicle/category-counts');
            return res.data;
        },
        staleTime: 1000 * 60 * 5,
    });
};

// get public vehicles
export const useGetPublicVehicles = (params) => {
    return useQuery({
        queryKey: ['publicVehicles', params],
        queryFn: async () => {
            const res = await API.get('/vehicle/get-public-vehicles', { params });
            return res.data;
        },
        placeholderData: keepPreviousData,
    });
};

// get public vehicle by id
export const usePublicAuctionDetails = (ids) => {
    return useQueries({
        queries: ids.map((id) => ({
            queryKey: ['publicAuctionDetail', id],
            queryFn: async () => {
                const res = await API.get(`/auction/get-public-auction-detail/${id}`);
                return res.data;
            },
        })),
    });
};

// get filter options 
export const useGetFilterOptions = (category = '') => {
    return useQuery({
        queryKey: ['vehicleFilterOptions', category],
        queryFn: async () => {
            const res = await API.get('/vehicle/get-filter-options', {
                params: category ? { category } : {},
            });
            return res.data;
        },
        staleTime: 10 * 60 * 1000,
    });
};

// get public stats
export const useGetPublicStats = () => {
    return useQuery({
        queryKey: ['publicStats'],
        queryFn: async () => {
            const res = await API.get('/vehicle/get-public-stats');
            return res.data;
        },
    });
};