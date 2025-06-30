from django.urls import path
from imgPositions import views

urlpatterns = [
    path('imgPositions/', views.imagePositions_list)
]