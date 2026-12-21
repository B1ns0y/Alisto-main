from django.db import models
from django.contrib.auth import get_user_model


CustomUser = get_user_model()



RECURRING_CHOICES = [
    ('None', 'None'),
    ('Daily', 'Daily'),
    ('Weekly', 'Weekly'),
    ('Monthly', 'Monthly')
]

PROJECT_LAYOUT_CHOICES = [
    ('list', 'List'),
    ('board', 'Board'),
]


class Project(models.Model):
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='projects')
    name = models.CharField(max_length=120)
    description = models.TextField(blank=True, default='')
    color = models.CharField(max_length=20, default='#007AFF')
    layout = models.CharField(max_length=10, choices=PROJECT_LAYOUT_CHOICES, default='list')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return self.name


class Task(models.Model):
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE)
    project = models.ForeignKey(
        Project,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='tasks',
    )
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, null=True)
    recurring = models.CharField(max_length=10, choices=RECURRING_CHOICES, default='None')
    is_important = models.BooleanField(default=False)
    is_completed = models.BooleanField(default=False)
    deadline = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return self.title