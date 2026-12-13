from django.contrib import admin
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from accounts.views import (
    CustomTokenObtainPairView,
    StudentRegistrationView,
)
from accounts.views import (
    CustomTokenObtainPairView,
    StudentRegistrationView,
    StudentProfileView,
)

urlpatterns = [
    path('admin/', admin.site.urls),

    # Shared authentication
    path(
        'api/auth/login/',
        CustomTokenObtainPairView.as_view(),
        name='login'
    ),

    # Refresh access token
    path(
        'api/auth/refresh/',
        TokenRefreshView.as_view(),
        name='token_refresh'
    ),

    # Student registration
    path(
        'api/auth/register/student/',
        StudentRegistrationView.as_view(),
        name='student_register'
    ),
    path(
    'api/student/profile/',
    StudentProfileView.as_view(),
    name='student_profile'
),
]