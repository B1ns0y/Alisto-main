import React, { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import EditUsernameModal from "../components/modals/EditUsernameModal";
import EditPasswordModal from "../components/modals/EditPasswordModal";
import { useUser } from "@/contexts/UserContext";
import { useQueryUser } from "@/hooks/tanstack/getUser/useQueryUser";
import useMutationUpdateAccountSettings from "@/hooks/tanstack/getUser/useMutationUpdateAccountSettings";
import { IUserProfileUpdate } from "@/interface/interfaces";
import {
  AVATARS,
  DEFAULT_AVATAR_ID,
  getAvatarOption,
  getAvatarSrc,
} from "@/constants/avatars";
import { cn } from "@/lib/utils";

const AccountSettings: React.FC = () => {
  const { username, setUsername, avatar, setAvatar, setProfilePicture } = useUser();
  const { data: userQueryData } = useQueryUser();
  const [showEditUsernameModal, setShowEditUsernameModal] = useState(false);
  const [showEditPasswordModal, setShowEditPasswordModal] = useState(false);
  const { toast } = useToast();

  const {
    useMutationUpdateUsername,
    useMutationUpdateAvatar,
    useMutationUpdatePassword,
  } = useMutationUpdateAccountSettings();
  const { mutate: updateUsername } = useMutationUpdateUsername();
  const { mutate: updateAvatar, isPending: isSavingAvatar } = useMutationUpdateAvatar();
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

  useEffect(() => {
    if (userQueryData?.avatar && userQueryData.avatar !== avatar) {
      setAvatar(userQueryData.avatar);
      setProfilePicture(getAvatarSrc(userQueryData.avatar));
    }
  }, [userQueryData?.avatar, avatar, setAvatar, setProfilePicture]);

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

  const handleSelectAvatar = (nextAvatarId: string) => {
    if (nextAvatarId === avatar || isSavingAvatar) return;

    const token = localStorage.getItem("access_token");
    if (!token) {
      toast({
        title: "Authentication Error",
        description: "You are not logged in. Please log in to update your avatar.",
        variant: "destructive",
      });
      return;
    }

    const previousAvatar = avatar || DEFAULT_AVATAR_ID;
    setAvatar(nextAvatarId);
    setProfilePicture(getAvatarSrc(nextAvatarId));

    updateAvatar(
      { avatar: nextAvatarId },
      {
        onSuccess: (updatedUser) => {
          const savedId = updatedUser?.avatar || nextAvatarId;
          setAvatar(savedId);
          setProfilePicture(getAvatarSrc(savedId));
          toast({
            title: "Avatar updated",
            description: `You're now using ${getAvatarOption(savedId).label}.`,
          });
        },
        onError: () => {
          setAvatar(previousAvatar);
          setProfilePicture(getAvatarSrc(previousAvatar));
          toast({
            title: "Update failed",
            description: "Could not save your avatar. Please try again.",
            variant: "destructive",
          });
        },
      }
    );
  };

  const activeAvatar = getAvatarOption(avatar || userQueryData?.avatar);

  const displayName =
    username || userQueryData?.username || localStorage.getItem("user_name") || "—";
  const displayEmail =
    userQueryData?.email || localStorage.getItem("user_email") || "—";

  return (
    <>
      <div className="divide-y divide-slate-200/80">
        {/* Avatar */}
        <section className="pb-6">
          <h3 className="text-sm font-semibold text-[#252b42] mb-3">Avatar</h3>
          <div className="flex items-center gap-4 mb-5">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 ring-1 ring-slate-200 shadow-sm overflow-hidden shrink-0">
              <img
                src={activeAvatar.src}
                className="w-full h-full object-cover"
                alt={activeAvatar.label}
              />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#252b42]">
                {activeAvatar.label}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Choose an AListō avatar. Displayed in your sidebar profile.
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label="Choose an avatar"
            className="grid grid-cols-4 gap-3 max-w-md"
          >
            {AVATARS.map((item) => {
              const isSelected = item.id === activeAvatar.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={isSavingAvatar}
                  aria-pressed={isSelected}
                  aria-label={item.label}
                  onClick={() => handleSelectAvatar(item.id)}
                  className={cn(
                    "group relative aspect-square rounded-2xl overflow-hidden bg-slate-100 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2 disabled:opacity-70",
                    isSelected
                      ? "ring-2 ring-[#007AFF] ring-offset-2 shadow-sm"
                      : "ring-1 ring-slate-200 hover:ring-slate-300 hover:scale-[1.03]"
                  )}
                >
                  <img
                    src={item.src}
                    alt={item.label}
                    className="w-full h-full object-cover"
                  />
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#007AFF] text-white shadow-sm"
                    >
                      <Check size={12} strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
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
