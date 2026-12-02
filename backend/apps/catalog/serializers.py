from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers
from .models import Brand, Category, Product, ProductImage


class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = ("name", "slug", "website", "logo_url")


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ("name", "slug", "description", "image_url")


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ("image_url", "alt_text", "is_primary", "sort_order")


class ProductListSerializer(serializers.ModelSerializer):
    brand = BrandSerializer(read_only=True)
    category = CategorySerializer(read_only=True)
    primary_image = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = (
            "name", "slug", "brand", "category", "model_number", "sku",
            "summary", "price", "currency", "price_basis", "stock_status", "primary_image",
            "is_featured", "source_url", "source_checked_at",
        )

    @extend_schema_field(ProductImageSerializer(allow_null=True))
    def get_primary_image(self, obj):
        images = list(obj.images.all())
        image = next((item for item in images if item.is_primary), images[0] if images else None)
        return ProductImageSerializer(image).data if image else None


class ProductDetailSerializer(ProductListSerializer):
    images = ProductImageSerializer(many=True, read_only=True)

    class Meta(ProductListSerializer.Meta):
        fields = ProductListSerializer.Meta.fields + (
            "description", "specifications", "compare_at_price",
            "stock_quantity", "images", "created_at", "updated_at",
        )
