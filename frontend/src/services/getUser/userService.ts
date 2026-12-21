import api from "@/middleware/api";
import { IUserLoginData, IUserProfile } from "@/interface/interfaces";

export const loginUser = async (data: IUserLoginData) => {
  const response = await api.post("/users/login/", data);
  return response;
};

export const fetchUserData = async () => {
  try {
    const res = await api.get(`/users/user/`);
    console.log(res.data);

    const user: IUserProfile = {
      username: res.data.username,
      email: res.data.email,
      avatar: res.data.avatar,
    };

    return user;
  } catch (error) {
    console.error("Error fetching user data:", error);
    throw error;
  }
};

export const refreshToken = async (): Promise<string> => {
  const refresh = localStorage.getItem('refresh_token');

  if (!refresh) {
    throw new Error('No refresh token found');
  }

  try {
    const response = await api.post(`/token/refresh/`, {
      refresh,
    });

    const newAccessToken = response.data.access;
    localStorage.setItem('access_token', newAccessToken);

    return newAccessToken;
  } catch (error) {
    console.error('Error refreshing token:', error);
    throw error;
  }
};


export const updateUser = async (data: IUserProfile) =>{
  try {
    const response = await api.put(`/users/update/`, data);
    console.log(response.data);
    return response.data;
  } catch (error) {
    throw error
  }
}




