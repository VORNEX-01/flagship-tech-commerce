from decimal import Decimal
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from drf_spectacular.utils import extend_schema
from apps.catalog.models import Product
from .models import Cart, CartItem, Order, OrderItem
from .serializers import CartSerializer, DemoCheckoutResponseSerializer, OrderSerializer

class CartView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CartSerializer
    def get_cart(self, user):
        cart, _ = Cart.objects.get_or_create(user=user)
        return cart
    @extend_schema(responses=CartSerializer)
    def get(self, request):
        return Response(CartSerializer(self.get_cart(request.user)).data)
    @extend_schema(request={"application/json": {"type": "object", "properties": {"product_slug": {"type": "string"}, "quantity": {"type": "integer", "minimum": 1, "maximum": 20}}, "required": ["product_slug"]}}, responses={201: CartSerializer})
    def post(self, request):
        product = get_object_or_404(Product, slug=request.data.get("product_slug"), is_active=True)
        try:
            quantity = int(request.data.get("quantity", 1))
        except (TypeError, ValueError):
            return Response({"detail": "Quantity must be an integer."}, status=400)
        if quantity < 1 or quantity > 20:
            return Response({"detail": "Quantity must be between 1 and 20."}, status=400)
        if product.stock_status in (Product.StockStatus.OUT_OF_STOCK, Product.StockStatus.PREORDER):
            return Response({"detail": "This product is not currently available for the demo cart."}, status=400)
        cart = self.get_cart(request.user)
        item, created = CartItem.objects.get_or_create(cart=cart, product=product, defaults={"quantity": quantity})
        if not created:
            if item.quantity + quantity > 20:
                return Response({"detail": "Maximum quantity per product is 20."}, status=400)
            item.quantity += quantity
            item.save(update_fields=["quantity"])
        return Response(CartSerializer(cart).data, status=status.HTTP_201_CREATED)
    @extend_schema(request={"application/json": {"type": "object", "properties": {"product_slug": {"type": "string"}}}}, responses=CartSerializer)
    def delete(self, request):
        cart = self.get_cart(request.user)
        product_slug = request.data.get("product_slug")
        if product_slug:
            CartItem.objects.filter(cart=cart, product__slug=product_slug).delete()
        else:
            cart.items.all().delete()
        return Response(CartSerializer(cart).data)

class CartItemDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CartSerializer
    @extend_schema(request={"application/json": {"type": "object", "properties": {"quantity": {"type": "integer", "minimum": 1, "maximum": 20}}, "required": ["quantity"]}}, responses=CartSerializer)
    def patch(self, request, item_id):
        item = get_object_or_404(CartItem, id=item_id, cart__user=request.user)
        try:
            quantity = int(request.data.get("quantity"))
        except (TypeError, ValueError):
            return Response({"detail": "Quantity must be an integer."}, status=400)
        if quantity < 1 or quantity > 20:
            return Response({"detail": "Quantity must be between 1 and 20."}, status=400)
        item.quantity = quantity
        item.save(update_fields=["quantity"])
        return Response(CartSerializer(item.cart).data)
    @extend_schema(responses=CartSerializer)
    def delete(self, request, item_id):
        item = get_object_or_404(CartItem, id=item_id, cart__user=request.user)
        cart = item.cart
        item.delete()
        return Response(CartSerializer(cart).data)

class CheckoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderSerializer
    @extend_schema(request=None, responses={201: DemoCheckoutResponseSerializer})
    @transaction.atomic
    def post(self, request):
        cart = Cart.objects.select_for_update().filter(user=request.user).first()
        if not cart or not cart.items.select_related("product").exists():
            return Response({"detail": "Your cart is empty."}, status=400)
        items = list(cart.items.select_related("product"))
        currencies = {item.product.currency for item in items}
        if len(currencies) != 1:
            return Response({"detail": "A demo order must contain products in one currency."}, status=400)
        if any(item.product.stock_status in (Product.StockStatus.OUT_OF_STOCK, Product.StockStatus.PREORDER) for item in items):
            return Response({"detail": "One or more products are unavailable."}, status=400)
        subtotal = sum((item.product.price * item.quantity for item in items), Decimal("0.00"))
        shipping = Decimal("0.00") if subtotal >= Decimal("150.00") else Decimal("9.99")
        tax = (subtotal * Decimal("0.08")).quantize(Decimal("0.01"))
        order = Order.objects.create(user=request.user, currency=items[0].product.currency, subtotal=subtotal, shipping_fee=shipping, tax_amount=tax, total=subtotal + shipping + tax)
        OrderItem.objects.bulk_create([OrderItem(order=order, product=item.product, product_name=item.product.name, sku=item.product.sku, unit_price=item.product.price, quantity=item.quantity) for item in items])
        cart.items.all().delete()
        return Response({"notice": "DEMO ONLY — no payment was processed and no real order was submitted.", "order": OrderSerializer(order).data}, status=201)

class OrderListView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related("items").order_by("-created_at")
