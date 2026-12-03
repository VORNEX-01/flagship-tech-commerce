from django.contrib.auth import get_user_model
from rest_framework import serializers
from .models import UserProfile

User = get_user_model()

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
