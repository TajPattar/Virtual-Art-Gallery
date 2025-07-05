from django.shortcuts import render

# Create your views here.
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from rest_framework.parsers import JSONParser
from imgPositions.serializers import InputImageSerializer, RefImageSerializer, OutputImageSerializer
from imgPositions.mlTest import computePositionsTheme
from imgPositions.kmeans import computePositionsKmeans

# not sure what verb to use? post??
# should this even be rest api?

# expected input: images: [{img id, img url, img width, img height}]
# expected output: galleryImages: [{img id, img width, img height, img x, img y, rotation=0}]
@csrf_exempt
def imagePositions_theme(request):
    if request.method == 'POST':
        data = JSONParser().parse(request)
        serializer = InputImageSerializer(data=data['inputImages'], many=True)
        if serializer.is_valid() and len(serializer.data) > 1:
            result = computePositionsTheme(serializer.data)
            serializedResults = OutputImageSerializer(result, many=True)
            return JsonResponse(serializedResults.data, status=200, safe=False)
        return JsonResponse(serializer.errors, status=400, safe=False)

# expected input: refImage: img Url, images: [{img id, img url, img width, img height}]
# expected output: galleryImages: [{img id, img width, img height, img x, img y, rotation=0}]
@csrf_exempt
def imagePositions_kmeans(request):
    if request.method == 'POST':
        data = JSONParser().parse(request)
        print(data)
        serializerInput = InputImageSerializer(data=data['inputImages'], many=True)
        seralizerRef = RefImageSerializer(data=data)
        if serializerInput.is_valid() and seralizerRef.is_valid() and len(serializerInput.data) > 1:
            result = computePositionsKmeans(seralizerRef.data, serializerInput.data)
            serializedResults = OutputImageSerializer(result, many=True)
            return JsonResponse(serializedResults.data, status=200, safe=False)
        return JsonResponse(serializerInput.errors, status=400, safe=False)