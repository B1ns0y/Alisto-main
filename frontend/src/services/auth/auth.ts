import api from "@/middleware/api";


export const register = async (payload:any) => {
    try {
        const res = await api.post(`/users/register/`, payload);  
        return res.data;   
    } catch (error) {
        throw error
    }
}