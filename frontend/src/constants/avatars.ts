export interface AvatarOption {
  id: string;
  label: string;
  src: string;
}

export const DEFAULT_AVATAR_ID = "sky-cat";

export const AVATARS: AvatarOption[] = [
  { id: "sky-cat", label: "Sky Cat", src: "/avatars/sky-cat.svg" },
  { id: "cool-cat", label: "Shades Cat", src: "/avatars/cool-cat.svg" },
  { id: "cloud-cat", label: "Cloud Nap", src: "/avatars/cloud-cat.svg" },
  { id: "star-cat", label: "Starlight Cat", src: "/avatars/star-cat.svg" },
  { id: "mint-cat", label: "Focus Cat", src: "/avatars/mint-cat.svg" },
  { id: "peach-cat", label: "Sunrise Cat", src: "/avatars/peach-cat.svg" },
  { id: "lavender-cat", label: "Dreamy Cat", src: "/avatars/lavender-cat.svg" },
  { id: "midnight-cat", label: "Night Owl", src: "/avatars/midnight-cat.svg" },
];

export function getAvatarOption(avatarId?: string | null): AvatarOption {
  return AVATARS.find((item) => item.id === avatarId) ?? AVATARS[0];
}

export function getAvatarSrc(avatarId?: string | null): string {
  return getAvatarOption(avatarId).src;
}
