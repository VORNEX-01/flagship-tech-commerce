from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from drf_spectacular.utils import extend_schema, OpenApiResponse
from .serializers import UserSerializer

@extend_schema(request=None, responses={403: OpenApiResponse(description="Registration is disabled for this demo storefront.")})
class RegisterView(APIView):
    throttle_scope = "auth_register"
    permission_classes = [permissions.AllowAny]
    def post(self, request, *args, **kwargs):
        return Response(
            {"detail": "Registration is disabled for this demo storefront. Use the demo account to explore the experience."},
            status=status.HTTP_403_FORBIDDEN,
        )

class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserSerializer
    def get(self, request):
        return Response(self.serializer_class(request.user).data)
