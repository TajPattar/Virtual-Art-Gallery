from django.urls import path, re_path
from imgPositions import views

urlpatterns = [
    path('imgPositionsTheme/', views.imagePositions_theme),
    path('imgPositionsKmeans2/', views.imagePositions_kmeans),
    path('imgPositionsKmeans/',  views.UserUploadedPicture.as_view()),
    re_path(r'^upload/(?P<filename>[^/]+)$', views.FileUploadView.as_view())
]