import re
from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from .models import AVATAR_CHOICES, CustomUser, DEFAULT_AVATAR

USERNAME_PATTERN = re.compile(r'^[A-Za-z0-9._-]{3,30}$')


def _validate_safe_username(value: str) -> str:
    cleaned = (value or "").strip()
    if not USERNAME_PATTERN.match(cleaned):
        raise serializers.ValidationError(
            "Username must be 3-30 characters and contain only letters, numbers, dots, underscores, or hyphens."
        )
    return cleaned

class CustomUserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = CustomUser
        fields = ['username', 'avatar', 'password']

    def validate_username(self, value):
        return _validate_safe_username(value)

    def validate_avatar(self, value):
        if not value:
            return DEFAULT_AVATAR
        valid_ids = {choice[0] for choice in AVATAR_CHOICES}
        if value not in valid_ids:
            raise serializers.ValidationError("Invalid avatar selection.")
        return value

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
     
        if password is not None:
            instance.set_password(password)
        
        instance.save()
        return instance
    

class RegisterSerializer(serializers.ModelSerializer):
    confirm_password = serializers.CharField(write_only=True)

    class Meta:
        model = CustomUser
        fields = ["full_name", "username", "password", "confirm_password"]
        extra_kwargs = {"password": {"write_only": True}}

    def validate_username(self, value):
        return _validate_safe_username(value)

    def validate(self, data):
        """Ensure passwords match and follow security rules."""
        if data["password"] != data["confirm_password"]:
            raise serializers.ValidationError({"password": ["Passwords do not match."]})

        try:
            validate_password(data["password"]) 
        except ValidationError as e:
            raise serializers.ValidationError({"password": e.messages})

        return data

    def create(self, validated_data):
        """Create user and handle additional fields."""
        validated_data.pop("confirm_password") 
        full_name = validated_data.pop("full_name", "")
        name_parts = full_name.split()
        validated_data["first_name"] = name_parts[0] if name_parts else ""
        validated_data["last_name"] = " ".join(name_parts[1:]) if len(name_parts) > 1 else ""

        try:
            password = validated_data.pop("password")
            user = CustomUser(email=None, is_active=False, **validated_data)
            user.set_password(password)
            user.save()
            return user
        except Exception as e:
            raise serializers.ValidationError({"error": str(e)}) # ✅ Ensure user is returned


class PasswordUpdateSerializer(serializers.Serializer):
    new_password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    confirm_password = serializers.CharField(write_only=True, required=True)


    def validate(self, attrs):
        if attrs['new_password'] != attrs['confirm_password']:
            raise serializers.ValidationError({'confirm_password': "Passwords do not match."})
        return attrs
    