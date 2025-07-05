from rest_framework import serializers

class OutputImageSerializer(serializers.Serializer):
    imageId = serializers.CharField(max_length=100)
    width = serializers.IntegerField()
    height = serializers.IntegerField()
    positionX = serializers.FloatField()
    positionY = serializers.FloatField()
    rotation = serializers.FloatField()

class InputImageSerializer(serializers.Serializer):
    imageUrl = serializers.CharField(max_length=100)
    imageId = serializers.CharField(max_length=100)
    width = serializers.IntegerField()
    height = serializers.IntegerField()

class RefImageSerializer(serializers.Serializer):
    refImage = serializers.CharField(max_length=100)


