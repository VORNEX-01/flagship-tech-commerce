from django.urls import path
from .views import CartItemDetailView, CartView, CheckoutView, OrderListView

urlpatterns = [
    path("cart/", CartView.as_view(), name="cart"),
    path("cart/items/<int:item_id>/", CartItemDetailView.as_view(), name="cart-item-detail"),
    path("checkout/demo/", CheckoutView.as_view(), name="demo-checkout"),
    path("orders/", OrderListView.as_view(), name="orders"),
]
