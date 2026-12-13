from django.db import models
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.contrib.auth.base_user import BaseUserManager
from django.core.validators import MinValueValidator, MaxValueValidator
from decimal import Decimal

from .fields import (
    YearField,
    MySQLTextField,
    MySQLEnumField
)


# =========================================================
# ACCOUNT MANAGER
# =========================================================

class AccountManager(BaseUserManager):

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("An email address is required.")

        email = self.normalize_email(email)

        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)

        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)
        extra_fields.setdefault("role", "admin")

        return self.create_user(email, password, **extra_fields)


# =========================================================
# ACCOUNT
# =========================================================

class Account(AbstractBaseUser, PermissionsMixin):

    class Role(models.TextChoices):
        STUDENT = "stud", "Student"
        HR = "hr", "HR"
        MANAGER = "manager", "Company Manager"
        ADMIN = "admin", "Administrator"

    user_id = models.AutoField(
        primary_key=True,
        db_column="Userid"
    )

    fullname = models.CharField(max_length=100)
    email = models.EmailField(max_length=100, unique=True)

    role = models.CharField(
        max_length=20,
        choices=Role.choices
    )

    phone = models.CharField(max_length=20)

    created_at = models.DateTimeField(auto_now_add=True)
    last_activity = models.DateTimeField(null=True, blank=True)

    is_staff = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    objects = AccountManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["fullname", "role"]

    class Meta:
        db_table = "account"

    def __str__(self):
        return self.email


# =========================================================
# STUDENT PROFILE
# =========================================================

class StudentProfile(models.Model):

    student = models.OneToOneField(
        Account,
        on_delete=models.CASCADE,
        primary_key=True,
        db_column="student_id"
    )
    class ApplicantType(models.TextChoices):
        STUDENT = "student", "Student / Intern"
        GRADUATE = "graduate", "Graduate"

    applicant_type = models.CharField(
        max_length=20,
        choices=ApplicantType.choices,
        default=ApplicantType.STUDENT
    )

    education_level = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    institution = models.CharField(
        max_length=150,
        blank=True,
        null=True
    )

    graduation_year = YearField(
        null=True,
        blank=True
    )

    qualifications = MySQLTextField(
        blank=True,
        null=True
    )


    # Optional profile bio
    bio = MySQLTextField(
        blank=True,
        null=True
    )
    work_experience = MySQLTextField(
        blank=True,
        null=True
    )
    has_work_experience = models.BooleanField(default=False)

    preferred_location = models.CharField(
        max_length=150,
        blank=True,
        null=True
    )

    # Optional profile CV
    profile_cv = models.FileField(
        upload_to="student_profiles/cvs/",
        blank=True,
        null=True
    )

    class Meta:
        db_table = "student_profile"
        constraints = [
            
        ]

    def __str__(self):
        return self.student.fullname


# =========================================================
# STUDENT CERTIFICATES
# Multiple certificates can belong to one student.
# =========================================================

class StudentCertificate(models.Model):

    certificate_id = models.AutoField(primary_key=True)

    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.CASCADE,
        db_column="student_id",
        related_name="certificates"
    )

    certificate_file = models.FileField(
        upload_to="student_profiles/certificates/"
    )

    certificate_name = models.CharField(
        max_length=150,
        blank=True,
        null=True
    )

    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "student_certificate"

    def __str__(self):
        return self.certificate_name or f"Certificate {self.certificate_id}"
    # =========================================================
# STUDENT SUPPORTING DOCUMENTS
# =========================================================

class StudentDocument(models.Model):

    document_id = models.AutoField(primary_key=True)

    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.CASCADE,
        db_column="student_id",
        related_name="documents"
    )

    document_name = models.CharField(max_length=150)

    document_file = models.FileField(
        upload_to="student_profiles/documents/"
    )

    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "student_document"

    def __str__(self):
        return self.document_name


# =========================================================
# COMPANY PROFILE
# =========================================================

class CompanyProfile(models.Model):

    company = models.OneToOneField(
        Account,
        on_delete=models.CASCADE,
        primary_key=True,
        db_column="Company_id"
    )

    company_name = models.CharField(max_length=150)
    industry = models.CharField(max_length=100)
    location = models.CharField(max_length=150)
    email = models.EmailField(max_length=100)
    phone_number = models.CharField(max_length=20)
    description = models.TextField(null=True, blank=True)

    class Meta:
        db_table = "company_profile"

    def __str__(self):
        return self.company_name


# =========================================================
# JOB / INTERNSHIP
# =========================================================

class JobInternship(models.Model):

    class OpportunityType(models.TextChoices):
        JOB = "job", "Job / Employment"
        INTERNSHIP = "internship", "Internship"

    job_id = models.AutoField(primary_key=True)

    company = models.ForeignKey(
        CompanyProfile,
        on_delete=models.CASCADE,
        db_column="company_id",
        related_name="opportunities"
    )

    title = models.CharField(max_length=150)
    description = MySQLTextField()
    location = models.CharField(max_length=100)

    salary = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[
            MinValueValidator(Decimal("0.00")),
        ]
    )

    type = MySQLEnumField(
        max_length=20,
        choices=OpportunityType.choices
    )

    posted_date = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "job_internship"
        constraints = [
            models.CheckConstraint(
                condition=models.Q(salary__isnull=True) | models.Q(salary__gte=0),
                name="job_salary_nonnegative_or_null",
            ),
        ]

    def __str__(self):
        return self.title


# =========================================================
# SKILL
# =========================================================

class Skill(models.Model):

    skill_id = models.AutoField(primary_key=True)

    skill_name = models.CharField(
        max_length=100,
        unique=True
    )

    class Meta:
        db_table = "skill"

    def __str__(self):
        return self.skill_name


# =========================================================
# STUDENT SKILL
# =========================================================

class StudentSkill(models.Model):

    pk = models.CompositePrimaryKey("student", "skill")

    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.CASCADE,
        db_column="student_id",
        related_name="student_skills"
    )

    skill = models.ForeignKey(
        Skill,
        on_delete=models.CASCADE,
        db_column="skill_id",
        related_name="students"
    )

    class Meta:
        db_table = "student_skill"


# =========================================================
# JOB SKILL
# =========================================================

class JobSkill(models.Model):

    pk = models.CompositePrimaryKey("job", "skill")

    job = models.ForeignKey(
        JobInternship,
        on_delete=models.CASCADE,
        db_column="job_id",
        related_name="job_skills"
    )

    skill = models.ForeignKey(
        Skill,
        on_delete=models.CASCADE,
        db_column="skill_id",
        related_name="job_opportunities"
    )

    class Meta:
        db_table = "job_skill"


# =========================================================
# AI RECOMMENDATION
# =========================================================

class AIRecommendation(models.Model):

    recommendation_id = models.AutoField(primary_key=True)

    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.PROTECT,
        db_column="student_id",
        related_name="recommendations"
    )

    job = models.ForeignKey(
        JobInternship,
        on_delete=models.PROTECT,
        db_column="job_id",
        related_name="recommendations"
    )

    score = models.FloatField(
        validators=[
            MinValueValidator(0),
            MaxValueValidator(100),
        ]
    )

    reason = MySQLTextField()
    generated_date = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "ai_recommendation"
        constraints = [
            models.CheckConstraint(
                condition=models.Q(score__gte=0) & models.Q(score__lte=100),
                name="recommendation_score_0_to_100",
            ),
        ]

    def __str__(self):
        return f"Recommendation {self.recommendation_id}"


# =========================================================
# PAYMENT
# =========================================================

class Payment(models.Model):

    class PaymentStatus(models.TextChoices):
        PENDING = "pending", "Pending"
        SUCCESSFUL = "successful", "Successful"
        FAILED = "failed", "Failed"

    payment_id = models.AutoField(primary_key=True)

    company = models.ForeignKey(
        CompanyProfile,
        on_delete=models.PROTECT,
        db_column="company_id",
        related_name="payments"
    )

    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[
            MinValueValidator(Decimal("0.01")),
        ]
    )

    transaction_ref = models.CharField(
        max_length=100,
        unique=True
    )

    status = MySQLEnumField(
        max_length=20,
        choices=PaymentStatus.choices,
        default=PaymentStatus.PENDING
    )

    payment_date = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "payment"
        constraints = [
            models.CheckConstraint(
                condition=models.Q(amount__gt=0),
                name="payment_amount_positive",
            ),
            models.CheckConstraint(
                condition=models.Q(status__in=["pending", "successful", "failed"]),
                name="payment_status_valid",
            ),
        ]

    def __str__(self):
        return self.transaction_ref


# =========================================================
# APPLICATION
# =========================================================

class Application(models.Model):

    class ApplicationStatus(models.TextChoices):
        PENDING = "pending", "Pending"
        REVIEWING = "reviewing", "Reviewing"
        ACCEPTED = "accepted", "Accepted"
        REJECTED = "rejected", "Rejected"

    application_id = models.AutoField(primary_key=True)

    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.PROTECT,
        db_column="student_id",
        related_name="applications"
    )

    job = models.ForeignKey(
        JobInternship,
        on_delete=models.PROTECT,
        db_column="job_id",
        related_name="applications"
    )

    # Required during new application submission.
    # Nullable here to preserve compatibility with existing records.
    cv = models.FileField(
        upload_to="applications/cvs/",
        null=True,
        blank=True
    )

    # Required during new application submission.
    # Nullable here to preserve compatibility with existing records.
    bio = MySQLTextField(
        null=True,
        blank=True
    )

    # Required by backend validation for job opportunities.
    graduation_year = YearField(
        null=True,
        blank=True
    )

    graduated_institution = models.CharField(
        max_length=150,
        null=True,
        blank=True
    )

    status = models.CharField(
        max_length=30,
        choices=ApplicationStatus.choices,
        default=ApplicationStatus.PENDING
    )

    application_date = models.DateField(auto_now_add=True)

    class Meta:
        db_table = "application"
        constraints = [
            models.CheckConstraint(
                condition=models.Q(
                    status__in=["pending", "reviewing", "accepted", "rejected"]
                ),
                name="application_status_valid",
            ),
        ]

    def __str__(self):
        return f"Application {self.application_id}"


# =========================================================
# COMPANY-DEFINED APPLICATION QUESTIONS
# =========================================================

class JobApplicationQuestion(models.Model):

    class QuestionType(models.TextChoices):
        TEXT = "text", "Text"
        NUMBER = "number", "Number"
        YES_NO = "yes_no", "Yes / No"

    question_id = models.AutoField(primary_key=True)

    job = models.ForeignKey(
        JobInternship,
        on_delete=models.CASCADE,
        db_column="job_id",
        related_name="application_questions"
    )

    question_text = models.TextField()

    question_type = models.CharField(
        max_length=20,
        choices=QuestionType.choices,
        default=QuestionType.TEXT
    )

    is_required = models.BooleanField(default=False)

    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        db_table = "job_application_question"
        ordering = ["display_order"]

    def __str__(self):
        return self.question_text


# =========================================================
# APPLICATION ANSWERS
# =========================================================

class ApplicationAnswer(models.Model):

    answer_id = models.AutoField(primary_key=True)

    application = models.ForeignKey(
        Application,
        on_delete=models.CASCADE,
        db_column="application_id",
        related_name="answers"
    )

    question = models.ForeignKey(
        JobApplicationQuestion,
        on_delete=models.PROTECT,
        db_column="question_id",
        related_name="answers"
    )

    answer = models.TextField(blank=True)

    class Meta:
        db_table = "application_answer"
        constraints = [
            models.UniqueConstraint(
                fields=["application", "question"],
                name="unique_application_question_answer"
            ),
        ]

    def __str__(self):
        return f"Answer {self.answer_id}"


# =========================================================
# NOTIFICATION
# =========================================================

class Notification(models.Model):

    notification_id = models.AutoField(primary_key=True)

    user = models.ForeignKey(
        Account,
        on_delete=models.CASCADE,
        db_column="user_id",
        related_name="notifications"
    )

    message = models.TextField()
    type = models.CharField(max_length=50)
    is_read = models.BooleanField(default=False)
    created_date = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "notification"