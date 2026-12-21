from django.contrib.auth.models import AbstractUser
from django.db import models
from django.core.files.base import ContentFile
import io
import uuid
from PIL import Image, ImageOps, UnidentifiedImageError

PROFILE_PICTURE_MAX_SIZE = 256  # px (width/height)
PROFILE_PICTURE_QUALITY = 70    # WebP quality


def compress_profile_picture(uploaded):
    """Resize to <=256px, strip metadata and re-encode as small WebP."""
    img = Image.open(uploaded)
    img = ImageOps.exif_transpose(img)
    if img.mode not in ('RGB', 'RGBA'):
        img = img.convert('RGBA' if 'transparency' in img.info else 'RGB')
    img.thumbnail((PROFILE_PICTURE_MAX_SIZE, PROFILE_PICTURE_MAX_SIZE), Image.LANCZOS)
    buffer = io.BytesIO()
    img.save(buffer, format='WEBP', quality=PROFILE_PICTURE_QUALITY, method=6)
    return ContentFile(buffer.getvalue(), name=f'{uuid.uuid4().hex[:12]}.webp')

def user_profile_picture_path(instance, filename):
    return f'profile_pictures/{instance.id}/{filename}'  # Saves to 'media/profile_pictures/<user_id>/<filename>'

class CustomUser(AbstractUser):
    class Meta:
        verbose_name = "User"
        verbose_name_plural = "Users"

    email = models.EmailField(unique=True)
    is_verified = models.BooleanField(default=False)
    profile_picture = models.ImageField(upload_to=user_profile_picture_path, blank=True, null=True)  
    full_name = models.CharField(max_length=255, blank=True, null=True)
    is_active = models.BooleanField(default=True) 
    username = models.CharField(max_length=255, unique=True)

    def save(self, *args, **kwargs):
        # Compress only freshly uploaded pictures (not already-stored ones).
        pic = self.profile_picture
        if pic and not getattr(pic, '_committed', True):
            try:
                compressed = compress_profile_picture(pic.file)
                self.profile_picture = compressed
            except (UnidentifiedImageError, OSError):
                if hasattr(pic.file, 'seek'):
                    pic.file.seek(0)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.username
