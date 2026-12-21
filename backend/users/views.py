from rest_framework import generics, status
from rest_framework.response import Response
from django.core.mail import send_mail
from django.conf import settings
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.utils.html import escape
from django.contrib.auth.tokens import default_token_generator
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
import logging
import re

logger = logging.getLogger(__name__)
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


class UploadProfilePictureView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request):
        user = request.user
        if 'profile_picture' not in request.FILES:
            return Response({"error": "No image uploaded"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user.profile_picture = request.FILES.get("profile_picture")  # Assign uploaded file
            user.save()  # Save the user instance
        except Exception as exc:
            logger.exception("Profile picture upload failed for user %s", user.id)
            return Response(
                {"error": f"Upload failed: {type(exc).__name__}: {exc}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        return Response(
            {
                "message": "Profile picture updated successfully",
                "profile_picture": request.build_absolute_uri(user.profile_picture.url)  # Get full URL
            }, 
            status=status.HTTP_200_OK
        )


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

            # Generate email verification link (for confirmation, not activation)
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            frontend_url = settings.FRONTEND_URL.rstrip("/")
            verification_link = f"{frontend_url}/verify-email/{uid}/{token}/"

            # HTML formatted email template
            html_message = f'''
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>AListō Email Confirmation</title>
            </head>
            <body style="margin: 0; padding: 0; font-family: Arial, sans-serif;">
                <div style="background: linear-gradient(to right, #0096FF, #ffffff, #0096FF); padding: 20px 0;">
                    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 20px;">
                        <div style="text-align: center; margin-bottom: 20px;">
                            <img src="https://i.imgur.com/nSRCAgP.png" alt="AListō" style="max-width: 600px;">
                        </div>
                        
                        <div style="padding: 20px;">
                            <h2 style="color: #0096FF; margin-bottom: 20px;">Hello!</h2>
                            
                            <p style="color: #666666; font-size: 16px; line-height: 1.5;">
                                Your account has been successfully created and verified! 🎉
                            </p>
                            
                            <p style="color: #666666; font-size: 16px; line-height: 1.5;">
                                Click the button below if you’d like to confirm your email address for added security:
                            </p>
                            
                            <div style="text-align: center; margin: 30px 0;">
                                <a href="{verification_link}" style="background-color: #0096FF; color: #ffffff; text-decoration: none; padding: 12px 30px; border-radius: 5px; font-weight: bold;">Confirm Email</a>
                            </div>

                            <p style="color: #666666; font-size: 16px; line-height: 1.5; margin-top: 30px;">Stay productive and rest easy,</p>
                            <p style="color: #0096FF; font-size: 16px; font-weight: bold;">AListō Team</p>
                        </div>
                    </div>
                </div>
            </body>
            </html>
            '''

            plain_text = (
                "Hello!\n\n"
                "Your account has been successfully created and verified! 🎉\n\n"
                "Click the link below if you’d like to confirm your email address for added security:\n"
                f"{verification_link}\n\n"
                "Stay productive and rest easy,\n"
                "AListō Team"
            )

            try:
                from django.core.mail import EmailMultiAlternatives
                import threading
                
                def send_email_task():
                    try:
                        subject = 'Welcome to AListō! Confirm Your Email'
                        from_email = settings.EMAIL_HOST_USER
                        to_email = [email]

                        email_message = EmailMultiAlternatives(subject, plain_text, from_email, to_email)
                        email_message.attach_alternative(html_message, "text/html")
                        email_message.send(fail_silently=False)
                    except Exception as mail_error:
                        print(f"Email sending error: {mail_error}")
                
                email_thread = threading.Thread(target=send_email_task)
                email_thread.daemon = True
                email_thread.start()
            
            except Exception as mail_error:
                print(f"Email thread error: {mail_error}")

            return Response(
                {"message": "Registration successful!"},
                status=status.HTTP_201_CREATED,
            )

        except serializers.ValidationError as ve:
            return Response(ve.detail, status=status.HTTP_400_BAD_REQUEST)

        except Exception as e:
            return Response({"non_field_errors": [str(e)]}, status=status.HTTP_400_BAD_REQUEST)


class VerifyEmailView(APIView):
    """View to handle email verification and complete user registration."""
    permission_classes = [AllowAny]
    
    def get(self, request, uidb64, token):
        try:
            from django.core.cache import cache
            
            # Get the cached user data
            cache_key = f"unverified_user_{uidb64}_{token}"
            user_cache_data = cache.get(cache_key)
            
            if not user_cache_data:
                print("Cache miss: No data found for key", cache_key)
                return Response(
                    {"error": "Verification link has expired or is invalid. Please register again."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Check if verification token is still valid (within 30 minutes)
            created_at = datetime.datetime.fromisoformat(user_cache_data['created_at'])
            if timezone.now() > created_at + timedelta(minutes=30):
                print("Token expired for user", user_cache_data['user_data'].get('email'))
                cache.delete(cache_key)
                return Response(
                    {"error": "Verification link has expired. Please register again."},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Create the user now that email is verified
            user_data = user_cache_data['user_data']
            
            # Check if user already exists (could have been created by another verification attempt)
            existing_user = CustomUser.objects.filter(email=user_data.get('email')).first()
            if existing_user:
                print("User already exists:", existing_user.username)
                # If user exists but is not verified, activate them
                if not existing_user.is_verified or not existing_user.is_active:
                    existing_user.is_active = True
                    existing_user.is_verified = True
                    existing_user.save()
                    cache.delete(cache_key)
                    return Response(
                        {"message": "Email verified successfully. Your account is now active."},
                        status=status.HTTP_200_OK
                    )
                else:
                    cache.delete(cache_key)
                    return Response(
                        {"message": "Your account was already verified. You can now log in."},
                        status=status.HTTP_200_OK
                    )
            
            # Create new user if doesn't exist
            user = CustomUser.objects.create_user(
                username=user_data.get('username'),
                email=user_data.get('email'),
                first_name=user_data.get('first_name', ''),
                last_name=user_data.get('last_name', '')
            )
            
            # Set password and activate user
            user.set_password(user_cache_data['password'])
            user.is_active = True
            user.is_verified = True 
            user.save()
            print("User created and activated:", user.username)

            # Delete the cache entry
            cache.delete(cache_key)
            
            # Return success response
            return Response(
                {"message": "Email verified successfully. Your account is now active."},
                status=status.HTTP_200_OK
            )
            
        except Exception as e:
            print(f"Verification Error: {str(e)}")
            return Response(
                {"error": f"An error occurred during verification: {str(e)}. Please try again."},
                status=status.HTTP_400_BAD_REQUEST
            )
        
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



class PasswordResetView(generics.GenericAPIView):
    permission_classes = [AllowAny]
    serializer_class = PasswordResetSerializer

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email']
        
        try:
            user = get_user_model().objects.get(email=email)
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            
            # Create reset link pointing to the frontend route
            frontend_url = settings.FRONTEND_URL.rstrip("/")
            reset_link = f"{frontend_url}/set-password-3/{uid}/{token}"
            
            # Build inline-styled, email-client-safe HTML email
            safe_username = escape(user.username)
            from_email = settings.DEFAULT_FROM_EMAIL or 'noreply@alisto.local'
            safe_reset_link = escape(reset_link)
            safe_from_email = escape(from_email)
            safe_logo_url = escape(f"{frontend_url}/logomark.png")

            html_message = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Reset your AListō password</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F6F9FC; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #252b42;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #F6F9FC; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 560px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
          <tr>
            <td style="padding: 36px 32px;">
              <div style="margin-bottom: 24px;">
                <img src="{safe_logo_url}" alt="AListō" width="112" style="display: block; width: 112px; height: auto; border: 0; font-size: 24px; font-weight: 800; color: #007AFF; letter-spacing: -0.02em;" />
              </div>

              <h1 style="margin: 0 0 12px 0; font-size: 22px; font-weight: 700; line-height: 1.3; color: #252b42;">
                Reset your password
              </h1>

              <p style="margin: 0 0 14px 0; font-size: 15px; line-height: 1.6; color: #475569;">
                Hi {safe_username},
              </p>

              <p style="margin: 0 0 24px 0; font-size: 15px; line-height: 1.6; color: #475569;">
                We received a request to reset the password for your AListō account. Click the button below to choose a new password.
              </p>

              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 0 28px 0;">
                <tr>
                  <td align="center" bgcolor="#007AFF" style="border-radius: 12px;">
                    <a href="{safe_reset_link}" target="_blank" style="display: inline-block; padding: 12px 24px; font-size: 15px; font-weight: 600; color: #ffffff; text-decoration: none; border-radius: 12px; background-color: #007AFF;">
                      Reset password
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 0 0 8px 0; font-size: 13px; line-height: 1.5; color: #64748b;">
                If the button doesn&rsquo;t work, copy and paste this link into your browser:
              </p>
              <div style="margin: 0 0 24px 0; padding: 12px 14px; background-color: #F8FAFC; border: 1px solid #e2e8f0; border-radius: 10px; font-size: 12px; line-height: 1.5; color: #334155; word-break: break-all;">
                <a href="{safe_reset_link}" target="_blank" style="color: #007AFF; text-decoration: none;">{safe_reset_link}</a>
              </div>

              <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #64748b;">
                Didn&rsquo;t request this? You can safely ignore this email &mdash; your password won&rsquo;t change.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding: 20px 32px; background-color: #F8FAFC; border-top: 1px solid #e2e8f0; text-align: center;">
              <p style="margin: 0 0 4px 0; font-size: 12px; font-weight: 600; color: #64748b;">
                Your Plans, Your Moves, AListō Grooves.
              </p>
              <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                {safe_from_email}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""

            plain_message = (
                f"Hi {user.username},\n\n"
                f"We received a request to reset the password for your AListō account.\n"
                f"Use the link below to set a new password:\n\n"
                f"{reset_link}\n\n"
                f"Didn't request this? You can safely ignore this email — your password won't change.\n\n"
                f"Your Plans, Your Moves, AListō Grooves."
            )

            send_mail(
                'Reset your AListō password',
                plain_message,
                from_email,
                [email],
                fail_silently=False,
                html_message=html_message,
            )
            return Response({'message': 'Password reset email sent.'}, status=status.HTTP_200_OK)
        except get_user_model().DoesNotExist:
            # Return 200 even if email not found for security reasons
            return Response({'message': 'If your email is registered, you will receive a password reset link.'}, 
                           status=status.HTTP_200_OK)


class PasswordResetConfirmView(generics.GenericAPIView):
    permission_classes = [AllowAny]
    serializer_class = PasswordResetConfirmSerializer

    def post(self, request, uidb64, token):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        try:
            # Decode the uidb64 to get the user primary key
            uid = force_str(urlsafe_base64_decode(uidb64))
            user = get_user_model().objects.get(pk=uid)
            
            # Validate the token
            if not default_token_generator.check_token(user, token):
                return Response(
                    {'error': 'Password reset link is invalid or has expired.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Set the new password
            user.password = make_password(serializer.validated_data['new_password'])
            user.save()
            
            return Response({'message': 'Password reset successfully'}, status=status.HTTP_200_OK)
        
        except (TypeError, ValueError, OverflowError, get_user_model().DoesNotExist):
            return Response(
                {'error': 'Invalid password reset link.'},
                status=status.HTTP_400_BAD_REQUEST
            )