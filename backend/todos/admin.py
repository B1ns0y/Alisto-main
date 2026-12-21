from django.contrib import admin
from .models import Project, Task

@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ('name', 'user', 'color', 'layout', 'created_at')
    list_filter = ('layout',)
    search_fields = ('name', 'user__username')

@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ('title', 'description', 'is_important', 'is_completed', 'user')  
    list_display_links = ('title',)  # Title is clickable to edit full task details
    list_editable = ('description','is_important', 'is_completed') 
    search_fields = ('title', 'user__username')  # Search bar for tasks and usernames



