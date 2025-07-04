from django.db import models


class ImagePosition(models.Model):
    positionX = models.FloatField(default=0)
    positionY = models.FloatField(default=0)
    width = models.FloatField(default=10)
    height = models.FloatField(default=10)
    rotation = models.FloatField(default=0)
    image = models.CharField(max_length=100)

# class KmeansInput(models.Model):
#     refImage = models.CharField(max_length=100)
#     images = models.ArrayField (
#         width = models.FloatField(default=10)
#         height = models.FloatField(default=10)
#         imageUrl = models.CharField(max_length=100)
#         imgId = models.CharField(max_length=100)
#     )
