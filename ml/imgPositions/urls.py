from django.urls import path
from imgPositions import views

urlpatterns = [
    path('imgPositionsTheme/', views.imagePositions_theme),
    path('imgPositionsKmeans/', views.imagePositions_kmeans)
]