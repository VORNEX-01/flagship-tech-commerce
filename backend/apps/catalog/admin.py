from django.contrib import admin
from .models import Brand, Category, PriceSnapshot, Product, ProductImage


@admin.register(Brand)
class BrandAdmin(admin.ModelAdmin):
    list_display = ("name", "is_active", "updated_at")
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "parent", "sort_order", "is_active")
    list_filter = ("is_active",)
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 0


class PriceSnapshotInline(admin.TabularInline):
    model = PriceSnapshot
    extra = 0
    readonly_fields = ("checked_at",)


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("name", "brand", "category", "price", "currency", "stock_status", "is_active")
    list_filter = ("is_active", "is_featured", "stock_status", "brand", "category")
    search_fields = ("name", "sku", "model_number", "brand__name")
    readonly_fields = ("created_at", "updated_at")
    inlines = (ProductImageInline, PriceSnapshotInline)


@admin.register(PriceSnapshot)
class PriceSnapshotAdmin(admin.ModelAdmin):
    list_display = ("product", "amount", "currency", "checked_at")
    list_filter = ("currency",)
    search_fields = ("product__name", "product__sku")
