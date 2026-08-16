from django.urls import path
from . import views

urlpatterns = [
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    path('register/', views.register_view, name='register'),
    path('download/<str:model_ids>/', views.download_models, name='download_models'),
    path('upload/', views.upload_model, name='upload_model'),
    path('api/models/advertising/', views.advertising_models, name='advertising_models'),
]