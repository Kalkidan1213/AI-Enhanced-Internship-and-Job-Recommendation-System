from django.db import transaction
from django.contrib.auth.password_validation import validate_password

from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import (
    Account,
    StudentProfile,
    StudentCertificate,
    StudentDocument,
    Skill,
    StudentSkill,
)


# =========================================================
# SHARED LOGIN SERIALIZER
# =========================================================

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)

        token["role"] = user.role
        token["fullname"] = user.fullname

        return token

    def validate(self, attrs):
        data = super().validate(attrs)

        data["user"] = {
            "user_id": self.user.user_id,
            "fullname": self.user.fullname,
            "email": self.user.email,
            "phone": self.user.phone,
            "role": self.user.role,
        }

        return data


# =========================================================
# STUDENT REGISTRATION SERIALIZER
# =========================================================

class StudentRegistrationSerializer(serializers.Serializer):

    # Account information
    fullname = serializers.CharField(max_length=100)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=20)
    password = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)

    # Student profile information
   

    applicant_type = serializers.ChoiceField(
        choices=StudentProfile.ApplicantType.choices
    )

    qualifications = serializers.CharField(
        required=False,
        allow_blank=True,
        allow_null=True
    )

    bio = serializers.CharField(
        required=False,
        allow_blank=True,
        allow_null=True
    )

    work_experience = serializers.CharField(
        required=False,
        allow_blank=True,
        allow_null=True
    )

    has_work_experience = serializers.BooleanField(
        required=False
    )

    education_level = serializers.CharField(
        required=False,
        allow_blank=True,
        allow_null=True,
        max_length=100
    )

    preferred_location = serializers.CharField(
        max_length=150,
        required=True
    )

    institution = serializers.CharField(
        required=False,
        allow_blank=True,
        allow_null=True,
        max_length=150
    )

    graduation_year = serializers.IntegerField(
        required=False,
        allow_null=True
    )

    # Required student skills
    skills = serializers.ListField(
        child=serializers.CharField(max_length=100),
        allow_empty=False
    )

    # Optional CV
    profile_cv = serializers.FileField(
        required=False,
        allow_null=True
    )

    # Optional multiple certificates
    certificates = serializers.ListField(
        child=serializers.FileField(),
        required=False,
        allow_empty=True
    )

    # Optional supporting documents
    documents = serializers.ListField(
        child=serializers.FileField(),
        required=False,
        allow_empty=True
    )

    # -----------------------------------------------------
    # EMAIL VALIDATION
    # -----------------------------------------------------

    def validate_email(self, value):

        if Account.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )

        return value

    # -----------------------------------------------------
    # PASSWORD VALIDATION
    # -----------------------------------------------------

    def validate_password(self, value):

        validate_password(value)

        return value

    # -----------------------------------------------------
    # GENERAL VALIDATION
    # -----------------------------------------------------

    def validate(self, attrs):

        applicant_type = attrs.get("applicant_type")

        # Graduate requirements
        if applicant_type == StudentProfile.ApplicantType.GRADUATE:

            if not attrs.get("institution"):
                raise serializers.ValidationError({
                    "institution": "Institution is required for graduates."
                })

            if not attrs.get("graduation_year"):
                raise serializers.ValidationError({
                    "graduation_year": "Graduation year is required for graduates."
                })

            if "has_work_experience" not in attrs:
                raise serializers.ValidationError({
                    "has_work_experience": "Please select Yes or No."
                })

            has_experience = attrs.get("has_work_experience")
            experience_details = attrs.get("work_experience") or ""

            if has_experience and not experience_details.strip():
                raise serializers.ValidationError({
                    "work_experience": "Please provide your work experience details."
                })

            if not has_experience:
                attrs["work_experience"] = ""

        else:
            attrs["has_work_experience"] = False
            attrs["work_experience"] = ""

        # Password confirmation
        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })

        # Remove empty skills and duplicate names
        skills = [
            skill.strip()
            for skill in attrs["skills"]
            if skill.strip()
        ]

        if not skills:
            raise serializers.ValidationError({
                "skills": "At least one skill is required."
            })

        attrs["skills"] = list({
            skill.lower(): skill
            for skill in skills
        }.values())

        return attrs

    # -----------------------------------------------------
    # CREATE STUDENT ACCOUNT AND PROFILE
    # -----------------------------------------------------

    @transaction.atomic
    def create(self, validated_data):

        certificates = validated_data.pop("certificates", [])
        documents = validated_data.pop("documents", [])
        skills = validated_data.pop("skills")

        password = validated_data.pop("password")
        validated_data.pop("confirm_password")

        email = validated_data.pop("email")
        fullname = validated_data.pop("fullname")
        phone = validated_data.pop("phone")

        # Create student account
        account = Account.objects.create_user(
            email=email,
            password=password,
            fullname=fullname,
            phone=phone,
            role=Account.Role.STUDENT
        )

        # Create student profile
        profile = StudentProfile.objects.create(
            student=account,
            **validated_data
        )

        # Save student skills
        for skill_name in skills:

            skill, created = Skill.objects.get_or_create(
                skill_name__iexact=skill_name,
                defaults={
                    "skill_name": skill_name
                }
            )

            StudentSkill.objects.create(
                student=profile,
                skill=skill
            )

        # Save optional certificates
        for certificate in certificates:

            StudentCertificate.objects.create(
                student=profile,
                certificate_name=certificate.name[:150],
                certificate_file=certificate
            )

        # Save optional supporting documents
        for document in documents:

            StudentDocument.objects.create(
                student=profile,
                document_name=document.name,
                document_file=document
            )

        # Return the created account
        return account


# =========================================================
# STUDENT CERTIFICATE SERIALIZER
# =========================================================

class StudentCertificateSerializer(serializers.ModelSerializer):

    class Meta:
        model = StudentCertificate
        fields = [
            "certificate_id",
            "certificate_name",
            "certificate_file",
            "uploaded_at",
        ]
        read_only_fields = fields


# =========================================================
# STUDENT DOCUMENT SERIALIZER
# =========================================================

class StudentDocumentSerializer(serializers.ModelSerializer):

    class Meta:
        model = StudentDocument
        fields = [
            "document_id",
            "document_name",
            "document_file",
            "uploaded_at",
        ]
        read_only_fields = fields


# =========================================================
# STUDENT PROFILE SERIALIZER
# =========================================================

class StudentProfileSerializer(serializers.ModelSerializer):

    fullname = serializers.CharField(
        source="student.fullname",
        read_only=True
    )

    email = serializers.EmailField(
        source="student.email",
        read_only=True
    )

    phone = serializers.CharField(
        source="student.phone",
        read_only=True
    )

    skills = serializers.SerializerMethodField()

    certificates = StudentCertificateSerializer(
        many=True,
        read_only=True
    )

    documents = StudentDocumentSerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = StudentProfile
        fields = [
            "fullname",
            "email",
            "phone",
            "applicant_type",
            "education_level",
            "institution",
            "graduation_year",
            "qualifications",
            "bio",
            "work_experience",
            "has_work_experience",
            "preferred_location",
            "profile_cv",
            "skills",
            "certificates",
            "documents",
        ]
        read_only_fields = fields

    def get_skills(self, obj):

        return [
            student_skill.skill.skill_name
            for student_skill in obj.student_skills.select_related("skill").all()
        ]