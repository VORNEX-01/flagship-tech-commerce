from django.contrib.auth import get_user_model, password_validation
from rest_framework import serializers
from .models import UserProfile

User = get_user_model()

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, trim_whitespace=False, validators=[])
    class Meta:
        model = User
        fields = ("id", "username", "email", "password", "first_name", "last_name")
        read_only_fields = ("id",)
    def validate_password(self, value):
        password_validation.validate_password(value)
        return value
    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User.objects.create_user(password=password, **validated_data)
        UserProfile.objects.create(user=user, role=UserProfile.Role.CUSTOMER)
        return user

class UserSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()
    class Meta:
        model = User
        fields = ("id", "username", "email", "first_name", "last_name", "role")
    def get_role(self, obj) -> str:
        if obj.is_superuser:
            return UserProfile.Role.ADMIN
        if obj.is_staff:
            return UserProfile.Role.STAFF
        profile = getattr(obj, "profile", None)
        return profile.role if profile else UserProfile.Role.CUSTOMER
