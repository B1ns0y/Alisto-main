from django.urls import path
from .views import *


urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', UserLoginView.as_view(), name='login'),
    path('user/', get_user_details, name='get_user_details'),
    path('update-password/', update_user_password, name='update_user_password'),
    path('update/', update_user_details, name='update_user_details'),
]