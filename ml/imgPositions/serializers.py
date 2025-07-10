from rest_framework import serializers

class OutputImageSerializer(serializers.Serializer):
    imageId = serializers.CharField(max_length=100)
    width = serializers.FloatField()
    height = serializers.FloatField()
    positionX = serializers.FloatField()
    positionY = serializers.FloatField()
    rotation = serializers.FloatField()

class InputImageSerializer(serializers.Serializer):
    imageUrl = serializers.URLField(max_length=100)
    imageId = serializers.CharField(max_length=100)
    width = serializers.FloatField()
    height = serializers.FloatField()

    def validate_width(self, value):
        if value <= 0:
            raise serializers.ValidationError("Width must be greater than 0.")
        return value
    def validate_height(self, value):
        if value <= 0:
            raise serializers.ValidationError("Height must be greater than 0.")
        return value

class RefImageSerializer(serializers.Serializer):
    # refImage = serializers.ImageField()
    refImage = serializers.CharField()
    # refImage = serializers.BoundField


