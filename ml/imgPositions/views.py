from django.shortcuts import render

# Create your views here.
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from rest_framework.parsers import JSONParser
from imgPositions.models import ImagePosition
from imgPositions.serializers import ImagePositionSerializer
from imgPositions.mlTest import computePositions

@csrf_exempt
def imagePositions_list(request):
    if request.method == 'POST':
        data = JSONParser().parse(request)
        serializer = ImagePositionSerializer(data=data)
        if serializer.is_valid():
            # should return image positions here
            computePositions([])
            return JsonResponse(serializer.data, status=200)
        return JsonResponse(serializer.errors, status=400)