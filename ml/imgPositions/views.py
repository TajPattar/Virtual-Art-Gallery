from django.shortcuts import render

# Create your views here.
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from rest_framework.parsers import JSONParser
from imgPositions.models import ImagePosition
from imgPositions.serializers import InputImageSerializer
from imgPositions.mlTest import computePositionsTheme
from imgPositions.kmeans import computePositionsKmeans

# not sure what verb to use? post??
# should this even be rest api?
@csrf_exempt

# expected input: images: [{img id, img url, img width, img height}]
# expected output: galleryImages: [{img id, img width, img height, img x, img y, rotation=0}]
def imagePositions_theme(request):
    if request.method == 'POST':
        data = JSONParser().parse(request)
        serializer = InputImageSerializer(data=data, many=True)
        if serializer.is_valid():
            result = computePositionsTheme(serializer.data)
            return JsonResponse(result, status=200)
        return JsonResponse(serializer.errors, status=400)

# expected input: refImage: img Url, images: [{img id, img url, img width, img height}]
# expected output: galleryImages: [{img id, img width, img height, img x, img y, rotation=0}]
def imagePositions_kmeans(request):
    if request.method == 'POST':
        data = JSONParser().parse(request)
        serializer = InputImageSerializer(data=data, many=True)
        if serializer.is_valid():
            computePositionsKmeans("", [])
            return JsonResponse(serializer.data, status=200)
        return JsonResponse(serializer.errors, status=400)