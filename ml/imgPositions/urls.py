from django.urls import path, re_path
from imgPositions import views

urlpatterns = [
    path('imgPositionsTheme/', views.imagePositions_theme),
    path('imgPositionsKmeans/', views.imagePositions_kmeans),
    path('', views.home)
    # path('imgPositionsKmeans/',  views.UserUploadedPicture.as_view()),
]