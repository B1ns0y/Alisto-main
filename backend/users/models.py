from django.contrib.auth.models import AbstractUser
from django.db import models

AVATAR_CHOICES = [
    ('sky-cat', 'Sky Cat'),
    ('cool-cat', 'Shades Cat'),
    ('cloud-cat', 'Cloud Nap'),
    ('star-cat', 'Starlight Cat'),
    ('mint-cat', 'Focus Cat'),
    ('peach-cat', 'Sunrise Cat'),
    ('lavender-cat', 'Dreamy Cat'),
    ('midnight-cat', 'Night Owl'),
]
DEFAULT_AVATAR = 'sky-cat'


def user_profile_picture_path(instance, filename):
    return f'profile_pictures/{instance.id}/{filename}'  # Saves to 'media/profile_pictures/<user_id>/<filename>'

class CustomUser(AbstractUser):
    class Meta:
        verbose_name = "User"
        verbose_name_plural = "Users"

    email = models.EmailField(unique=True, blank=True, null=True)
    is_verified = models.BooleanField(default=False)
    profile_picture = models.ImageField(upload_to=user_profile_picture_path, blank=True, null=True)
    avatar = models.CharField(max_length=50, choices=AVATAR_CHOICES, default=DEFAULT_AVATAR, blank=True)
    full_name = models.CharField(max_length=255, blank=True, null=True)
    is_active = models.BooleanField(default=True)
    username = models.CharField(max_length=255, unique=True)

    def __str__(self):
        return self.username
