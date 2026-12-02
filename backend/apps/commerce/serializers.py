from rest_framework import serializers
from .models import Cart, CartItem, Order, OrderItem

class CartItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    product_slug = serializers.CharField(source="product.slug", read_only=True)
    unit_price = serializers.DecimalField(source="product.price", max_digits=12, decimal_places=2, read_only=True)
    currency = serializers.CharField(source="product.currency", read_only=True)
    class Meta:
        model = CartItem
        fields = ("id", "product", "product_name", "product_slug", "unit_price", "currency", "quantity")
        read_only_fields = ("id", "product_name", "product_slug", "unit_price", "currency")

class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    class Meta:
        model = Cart
        fields = ("id", "items", "updated_at")

class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ("product_name", "sku", "unit_price", "quantity")

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    class Meta:
        model = Order
        fields = ("reference", "status", "currency", "subtotal", "shipping_fee", "tax_amount", "total", "is_demo", "created_at", "items")

class DemoCheckoutResponseSerializer(serializers.Serializer):
    notice = serializers.CharField()
    order = OrderSerializer()
