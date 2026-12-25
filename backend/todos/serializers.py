import re
from django.utils import timezone 
from rest_framework import serializers
from .models import *
from django.contrib.auth import get_user_model

User = get_user_model()
USERNAME_PATTERN = re.compile(r'^[A-Za-z0-9._-]{3,30}$')

class ProjectSerializer(serializers.ModelSerializer):
    task_count = serializers.SerializerMethodField()
    starter_tasks = serializers.ListField(
        child=serializers.CharField(max_length=200),
        required=False,
        write_only=True,
    )

    class Meta:
        model = Project
        fields = [
            "id", "name", "description", "color", "layout",
            "task_count", "starter_tasks", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "task_count", "created_at", "updated_at"]

    def get_task_count(self, obj):
        return obj.tasks.filter(is_completed=False).count()

    def create(self, validated_data):
        starter_tasks = validated_data.pop("starter_tasks", [])
        project = super().create(validated_data)
        user = validated_data.get("user")
        if user and starter_tasks:
            tasks_to_create = [
                Task(user=user, project=project, title=title.strip())
                for title in starter_tasks
                if title and title.strip()
            ]
            if tasks_to_create:
                Task.objects.bulk_create(tasks_to_create)
        return project


class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = [
            "id", "title", "description", "recurring",
            "is_important", "is_completed", "deadline", "user", "project",
            "created_at", "updated_at"
        ]
        read_only_fields = ["id", "user", "created_at", "updated_at"]

    def validate_project(self, value):
        if value is not None:
            request = self.context.get("request")
            user = getattr(request, "user", None)
            if not user or user.is_anonymous or value.user_id != user.id:
                raise serializers.ValidationError("Invalid project.")
        return value
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        user = None
        if 'request' in self.context:
            user = self.context['request'].user
        elif 'user' in self.context:
            user = self.context['user']
        
        if user and not user.is_anonymous:
            # Log the user
            print(f"Serializer initialized with user: {user.id}")
        else:
            print("No user found in context or user is anonymous")


class SettingsSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False)
    profile_picture = serializers.ImageField(required=False)

    class Meta:
        model = User
        fields = ["username", "password", "profile_picture"]

    def validate_username(self, value):
        cleaned = (value or "").strip()
        if not USERNAME_PATTERN.match(cleaned):
            raise serializers.ValidationError(
                "Username must be 3-30 characters and contain only letters, numbers, dots, underscores, or hyphens."
            )
        return cleaned

    def update(self, instance, validated_data):
        # Update username
        instance.username = validated_data.get("username", instance.username)

        # Update password if provided
        password = validated_data.get("password")
        if password:
            instance.set_password(password)  # Hash the new password

        # Update profile picture
        profile_picture = validated_data.get("profile_picture")
        if profile_picture:
            instance.profile_picture = profile_picture

        instance.save()
        return instance