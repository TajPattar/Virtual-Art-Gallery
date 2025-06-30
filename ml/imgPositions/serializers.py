from rest_framework import serializers
from imgPositions.models import ImagePosition

class ImagePositionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ImagePosition
        fields = ['positionX', 'positionY', 'width', 'height', 'rotation', 'image']