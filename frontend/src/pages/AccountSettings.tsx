import React, { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import EditUsernameModal from "../components/modals/EditUsernameModal";
import EditPasswordModal from "../components/modals/EditPasswordModal";
import { useUser } from "@/contexts/UserContext";
import { useQueryUser } from "@/hooks/tanstack/getUser/useQueryUser";
import useMutationUpdateAccountSettings from "@/hooks/tanstack/getUser/useMutationUpdateAccountSettings";
import { IUserProfileUpdate } from "@/interface/interfaces";
import api from "@/middleware/api";

const DEFAULT_PROFILE_PICTURE = "https://i.imgur.com/BLpauUN.jpeg";

const AccountSettings: React.FC = () => {
  const { username, setUsername, profilePicture, setProfilePicture } = useUser();
  const queryClient = useQueryClient();
  const { data: userQueryData } = useQueryUser();
  const [showEditUsernameModal, setShowEditUsernameModal] = useState(false);
  const [showEditPasswordModal, setShowEditPasswordModal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  const { useMutationUpdateUsername, useMutationUpdatePassword } =
    useMutationUpdateAccountSettings();
  const { mutate: updateUsername } = useMutationUpdateUsername();
  const { mutate: updatePassword } = useMutationUpdatePassword();

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      toast({
        title: "Authentication Error",
        description: "You are not logged in. Please log in to access your settings.",
        variant: "destructive",
      });
    }
  }, [toast]);

  const handleUsernameUpdate = (data: IUserProfileUpdate) => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      toast({
        title: "Authentication Error",
        description: "You are not logged in. Please log in to update your username.",
        variant: "destructive",
      });
      return;
    }

    updateUsername(data);
    if (data.username) setUsername(data.username);
  };

  const handlePasswordUpdate = (data: IUserProfileUpdate) => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      toast({
        title: "Authentication Error",
        description: "You are not logged in.",
        variant: "destructive",
      });
      return;
    }

    updatePassword(data);
  };

  const handlePhotoSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    setLocalPreview(objectUrl);

    const formData = new FormData();
    formData.append("profile_picture", file);

    setIsUploading(true);
    try {
      const response = await api.post("/user/upload-profile-picture/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (response.data?.profile_picture) {
        const separator = response.data.profile_picture.includes("?") ? "&" : "?";
        setProfilePicture(`${response.data.profile_picture}${separator}t=${Date.now()}`);
      }
      await queryClient.invalidateQueries({ queryKey: ["user"] });
      toast({
        title: "Photo updated",
        description: "Your profile photo has been saved.",
      });
    } catch {
      toast({
        title: "Upload failed",
        description: "Could not upload profile photo. Please try another image.",
        variant: "destructive",
      });
    } finally {
      setLocalPreview(null);
      URL.revokeObjectURL(objectUrl);
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const avatarSrc = localPreview || profilePicture || DEFAULT_PROFILE_PICTURE;

  const displayName =
    username || userQueryData?.username || localStorage.getItem("user_name") || "—";
  const displayEmail =
    userQueryData?.email || localStorage.getItem("user_email") || "—";

  return (
    <>
      <div className="divide-y divide-slate-200/80">
        {/* Photo */}
        <section className="pb-6">
          <h3 className="text-sm font-semibold text-[#252b42] mb-3">Photo</h3>
          <div className="flex flex-wrap items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 ring-1 ring-slate-200 overflow-hidden shrink-0">
              <img
                key={avatarSrc}
                src={avatarSrc}
                className="w-full h-full object-cover"
                alt="Profile"
                onError={(e) => {
                  e.currentTarget.src = DEFAULT_PROFILE_PICTURE;
                }}
              />
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoSelected}
              />
              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-sm font-medium text-[#252b42] shadow-sm transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
              >
                <Upload size={15} />
                {isUploading ? "Uploading..." : "Change photo"}
              </button>
              <p className="mt-1.5 text-xs text-slate-500">
                JPG, PNG, or WebP. Displayed in your sidebar profile.
              </p>
            </div>
          </div>
        </section>

        {/* Username */}
        <section className="py-6 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-[#252b42]">Username</h3>
            <p className="mt-1 text-sm text-slate-600 truncate">{displayName}</p>
          </div>
          <button
            type="button"
            onClick={() => setShowEditUsernameModal(true)}
            className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-sm font-medium text-[#252b42] shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
          >
            Change username
          </button>
        </section>

        {/* Email */}
        <section className="py-6">
          <h3 className="text-sm font-semibold text-[#252b42]">Email</h3>
          <p className="mt-1 text-sm text-slate-600 break-all">{displayEmail}</p>
        </section>

        {/* Password */}
        <section className="pt-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[#252b42]">Password</h3>
            <p className="mt-1 text-sm text-slate-500 tracking-widest">••••••••••</p>
          </div>
          <button
            type="button"
            onClick={() => setShowEditPasswordModal(true)}
            className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-sm font-medium text-[#252b42] shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]"
          >
            Change password
          </button>
        </section>
      </div>

      {showEditUsernameModal && (
        <EditUsernameModal
          currentUsername={username}
          onClose={() => setShowEditUsernameModal(false)}
          onSave={handleUsernameUpdate}
        />
      )}
      {showEditPasswordModal && (
        <EditPasswordModal
          onClose={() => setShowEditPasswordModal(false)}
          onSave={handlePasswordUpdate}
        />
      )}
    </>
  );
};

export default AccountSettings;
