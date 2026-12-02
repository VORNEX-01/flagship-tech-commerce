from rest_framework.permissions import BasePermission
from .models import UserProfile

class IsStaffOrAdmin(BasePermission):
    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        profile = getattr(user, "profile", None)
        return bool(user.is_staff or user.is_superuser or (profile and profile.role in (UserProfile.Role.STAFF, UserProfile.Role.ADMIN)))

class IsAdminRole(BasePermission):
    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        profile = getattr(user, "profile", None)
        return bool(user.is_superuser or (profile and profile.role == UserProfile.Role.ADMIN))
