from rest_framework import serializers
from imgPositions.models import ImagePosition

class ImagePositionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ImagePosition
        fields = ['positionX', 'positionY', 'width', 'height', 'rotation', 'image']

class InputImageSerializer(serializers.Serializer):
    imageUrl = serializers.CharField(max_length=100)
    imageId = serializers.CharField(max_length=100)
    width = serializers.IntegerField()
    height = serializers.IntegerField()


