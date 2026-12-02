from django.contrib import admin
from .models import Cart, CartItem, Order, OrderItem

class CartItemInline(admin.TabularInline):
    model = CartItem
    extra = 0

@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "updated_at")
    inlines = (CartItemInline,)

class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ("product", "product_name", "sku", "unit_price", "quantity")

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("reference", "user", "status", "total", "currency", "is_demo", "created_at")
    list_filter = ("status", "currency", "is_demo")
    readonly_fields = ("reference", "user", "status", "currency", "subtotal", "shipping_fee", "tax_amount", "total", "is_demo", "created_at")
    inlines = (OrderItemInline,)
