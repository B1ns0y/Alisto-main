from rest_framework import generics, status
from rest_framework.response import Response
from django.conf import settings
from django.urls import reverse
from rest_framework.parsers import MultiPartParser, FormParser
from .serializers import *
from .models import CustomUser
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.generics import GenericAPIView
from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import make_password
from rest_framework import serializers
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework.permissions import AllowAny, IsAuthenticated
import re
from rest_framework.decorators import api_view, permission_classes
from rest_framework.views import APIView
import datetime
from datetime import timedelta
from django.utils import timezone
from rest_framework.exceptions import AuthenticationFailed
from django.contrib.auth import authenticate, login


User = get_user_model()



class UserDetailView(generics.RetrieveUpdateAPIView):
    queryset = CustomUser.objects.all()
    serializer_class = CustomUserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_user_details(request):
    user = request.user
    serializer = CustomUserSerializer(user, context={'request': request})
    return Response(serializer.data)

@api_view(['POST', 'PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def update_user_details(request):
    user = request.user
    serializer = CustomUserSerializer(user, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=400)


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        username_or_email = attrs.get("username")  # Can be username or email
        password = attrs.get("password")

        user = User.objects.filter(username=username_or_email).first() or User.objects.filter(email=username_or_email).first()

        if not user or not user.check_password(password):
            raise serializers.ValidationError("Invalid credentials")

        # Use default validation to generate tokens
        data = super().validate(attrs)
        data["username"] = user.username  # Ensure username is included in response
        return data

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

@api_view(['POST', 'PUT'])
@permission_classes([IsAuthenticated])
def update_user_password(request):
    user = request.user
    serializer = PasswordUpdateSerializer(data=request.data, context={'request': request})
    if serializer.is_valid():
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        return Response({"message": "Password updated successfully"})
    return Response(serializer.errors, status=400)

class RegisterView(generics.CreateAPIView):
    """Register a new user with email confirmation (but already activated and verified)."""
    queryset = CustomUser.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def validate_password(self, password):
        """Ensure password is at least 6 characters long."""
        if len(password) < 6:
            return "Password must be at least 6 characters long."
        return None  

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)

        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        user_data = serializer.validated_data
        password = user_data["password"]
        email = user_data.get("email")

        password_error = self.validate_password(password)
        if password_error:
            return Response({"password": [password_error]}, status=status.HTTP_400_BAD_REQUEST)

        if not email:
            return Response({"email": ["Email is required for registration."]}, status=status.HTTP_400_BAD_REQUEST)

        try:
            # Create user and set them as active & verified
            user = serializer.create(serializer.validated_data)
            user.is_active = True
            user.is_verified = True
            user.save()

            return Response(
                {"message": "Registration successful!"},
                status=status.HTTP_201_CREATED,
            )

        except serializers.ValidationError as ve:
            return Response(ve.detail, status=status.HTTP_400_BAD_REQUEST)

        except Exception as e:
            return Response({"non_field_errors": [str(e)]}, status=status.HTTP_400_BAD_REQUEST)



class CustomLoginSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)

        if not self.user.is_active:
            raise AuthenticationFailed("Your account is not activated. Please verify your email.")

        data['username'] = self.user.username
        return data


class UserLoginView(TokenObtainPairView):
    serializer_class = CustomLoginSerializer

    def post(self, request, *args, **kwargs):
        identifier = (request.data.get('username') or '').strip()
        password = request.data.get('password')

        matched_user = (
            CustomUser.objects.filter(username=identifier).first()
            or CustomUser.objects.filter(email__iexact=identifier).first()
        )
        auth_username = matched_user.username if matched_user else identifier

        if user := authenticate(request=request, username=auth_username, password=password):
            login(request, user)
            refresh = self.get_serializer().get_token(user)
            return Response({
                "message": "Login successful!",
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                    "full_name": user.full_name}
            },status=status.HTTP_200_OK)
        return Response({'error': 'Invalid Credentials. Please try again'}, status=401)
