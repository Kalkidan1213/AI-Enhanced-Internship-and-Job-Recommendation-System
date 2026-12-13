from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken

from rest_framework.permissions import AllowAny
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from accounts.models import StudentProfile
from accounts.serializers import StudentProfileSerializer

from .serializers import (
    CustomTokenObtainPairSerializer,
    StudentRegistrationSerializer,
)


# =========================================================
# SHARED LOGIN VIEW
# =========================================================

class CustomTokenObtainPairView(TokenObtainPairView):

    serializer_class = CustomTokenObtainPairSerializer
    permission_classes = [AllowAny]


# =========================================================
# STUDENT REGISTRATION VIEW
# =========================================================

class StudentRegistrationView(APIView):

    permission_classes = [AllowAny]

    parser_classes = [
        MultiPartParser,
        FormParser,
    ]

    def post(self, request):

        serializer = StudentRegistrationSerializer(
            data=request.data
        )

        if serializer.is_valid():

            user = serializer.save()

            # Generate JWT tokens
            refresh = RefreshToken.for_user(user)

            # Add user information to the tokens
            refresh["role"] = user.role
            refresh["fullname"] = user.fullname

            return Response({

                "message": "Student registered successfully.",

                "refresh": str(refresh),

                "access": str(refresh.access_token),

                "user": {
                    "user_id": user.user_id,
                    "fullname": user.fullname,
                    "email": user.email,
                    "phone": user.phone,
                    "role": user.role,
                }

            }, status=status.HTTP_201_CREATED)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
class StudentProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            profile = StudentProfile.objects.get(student=request.user)
        except StudentProfile.DoesNotExist:
            return Response(
                {"error": "Student profile not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = StudentProfileSerializer(
            profile,
            context={"request": request}
        )

        return Response(serializer.data, status=status.HTTP_200_OK)