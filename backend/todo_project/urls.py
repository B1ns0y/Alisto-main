from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from todos.views import (
    CreateTaskView,
    ProjectViewSet,
    TaskViewSet,
    UserSettingsView,
    clear_completed_tasks,
    delete_task,
    get_tasks,
    progress_tracker,
    task_notifications,
    update_task,
)
from users.views import (
    CustomTokenObtainPairView,
    PasswordResetConfirmView,
    PasswordResetView,
    RegisterView,
    UserDetailView,
    UserLoginView,
    VerifyEmailView,
    get_user_details,
    update_user_details,
    update_user_password,
)

router = DefaultRouter()
router.register(r'tasks', TaskViewSet, basename='task')
router.register(r'projects', ProjectViewSet, basename='project')

urlpatterns = [
    path('api/token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/users/register/', RegisterView.as_view(), name='register'),
    path('api/users/login/', UserLoginView.as_view(), name='login'),
    path('api/users/user/', get_user_details, name='get_user_details'),
    path('api/users/update/', update_user_details, name='update_user_details'),
    path('api/users/update-password/', update_user_password, name='update_user_password'),
    path('api/users/password-reset/', PasswordResetView.as_view(), name='password-reset'),
    path('api/users/password-reset-confirm/<uidb64>/<token>/', PasswordResetConfirmView.as_view(), name='password-reset-confirm'),
    path('api/users/verify-email/<uidb64>/<token>/', VerifyEmailView.as_view(), name='email-verify'),
    path('api/todos/', get_tasks, name='get-tasks'),
    path('api/todos/dashboard/', get_tasks, name='dashboard'),
    path('api/todos/settings/', UserSettingsView.as_view(), name='settings'),
    path('api/todos/create_task/', CreateTaskView.as_view(), name='create-task'),
    path('api/todos/update_task/<int:task_id>/', update_task, name='update-task'),
    path('api/todos/delete_task/<int:task_id>/', delete_task, name='delete-task'),
    path('api/todos/clear_completed/', clear_completed_tasks, name='clear-completed-tasks'),
    path('api/todos/notifications/', task_notifications, name='task-notifications'),
    path('api/todos/progress/', progress_tracker, name='progress-tracker'),
    path('api-auth/', include('rest_framework.urls')),
    path('api/auth/user', UserDetailView.as_view(), name='user-detail'),
    path('api/', include('todos.urls')),
    path('api/', include('users.urls')),
    path('api/', include(router.urls)),
    path('admin/', admin.site.urls),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
