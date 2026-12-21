import api from "@/middleware/api";
import { DEFAULT_AVATAR_ID, getAvatarSrc } from "@/constants/avatars";
import React, { createContext, useState, useContext, ReactNode, useEffect } from "react";

interface UserContextType {
  username: string;
  setUsername: (name: string) => void;
  avatar: string;
  setAvatar: (avatarId: string) => void;
  profilePicture: string | null;
  setProfilePicture: (url: string | null) => void;
  updateUser: (data: { username?: string; avatar?: string }) => Promise<void>;
  initializeUser: (userData: any) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [username, setUsername] = useState("User");
  const [avatar, setAvatar] = useState<string>(DEFAULT_AVATAR_ID);
  const [profilePicture, setProfilePicture] = useState<string | null>(
    getAvatarSrc(DEFAULT_AVATAR_ID)
  );

  // Function to initialize user with default avatar
  const initializeUser = (userData: any) => {
    const nextAvatar = userData.avatar || DEFAULT_AVATAR_ID;
    setUsername(userData.username);
    setAvatar(nextAvatar);
    setProfilePicture(getAvatarSrc(nextAvatar));
  };

  // Fetch user data from Django when the app loads
  useEffect(() => {
    const fetchUserData = async () => {
      const token = localStorage.getItem("access_token");
      
      // Prevents unnecessary requests if no token is found
      if (!token) {
        console.warn("No access token found. Skipping user data fetch.");
        return;
      }

      try {
        const response = await api.get(`/users/user/`);

        // Use initializeUser instead of setting values directly
        initializeUser(response.data);
      } catch (error: any) {
        console.error("Error fetching user data:", error);
        
        // Logout user if the token is invalid or expired
        if (error.response?.status === 401) {
          localStorage.removeItem("access_token");
          console.warn("Session expired. Logging out.");
        }
      }
    };

    fetchUserData();
  }, []);

  // Function to update user details in Django
  const updateUser = async (data: { username?: string; avatar?: string }) => {
    const token = localStorage.getItem("access_token");
    
    if (!token) {
      console.error("No access token found. Cannot update user.");
      return;
    }

    try {
      const response = await api.put(`/users/update/`, data);

      if (data.username) setUsername(response.data.username);
      if (data.avatar) {
        const nextAvatar = response.data.avatar || DEFAULT_AVATAR_ID;
        setAvatar(nextAvatar);
        setProfilePicture(getAvatarSrc(nextAvatar));
      }
      return response.data;
    } catch (error) {
      console.error("Error updating user:", error);
    }
  };

  return (
    <UserContext.Provider value={{ 
      username, 
      setUsername, 
      avatar,
      setAvatar,
      profilePicture, 
      setProfilePicture, 
      updateUser,
      initializeUser 
    }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = (): UserContextType => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};