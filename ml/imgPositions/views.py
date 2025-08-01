from django import views
from django.shortcuts import render

# Create your views here.
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from rest_framework.parsers import MultiPartParser, FileUploadParser, FormParser, JSONParser
from rest_framework.views import APIView
from urllib.error import HTTPError
from imgPositions.serializers import InputImageSerializer, RefImageSerializer, OutputImageSerializer
from imgPositions.mlTest import computePositionsTheme
from imgPositions.kmeans import computePositionsKmeans
from imgPositions.generateImageInfo import generate_info
from PIL import UnidentifiedImageError
from sklearn.utils import _param_validation
from imgPositions.exceptions import ImagePositionsError

@csrf_exempt
def home(request):
    return JsonResponse({"message":"ok"}, status=200)

# expected input: images: [{img id, img url, img width, img height}]
# expected output: galleryImages: [{img id, img width, img height, img x, img y, rotation=0}]
@csrf_exempt
def imagePositions_theme(request):
    if request.method == 'POST':
        data = JSONParser().parse(request)
        try:
            serializer = InputImageSerializer(data=data['inputImages'], many=True)
            if not serializer.is_valid():
                return JsonResponse({"message":serializer.errors}, status=400)
            if not len(serializer.data) > 1:
                return JsonResponse({"message": "Input images length must be greater than 1."}, status=400)
            result = computePositionsTheme(serializer.data)
            serializedResults = OutputImageSerializer(result, many=True)
            return JsonResponse(serializedResults.data, status=200, safe=False)
        except HTTPError as error:
            return JsonResponse({"message":error.reason}, status=404)
        except KeyError:
            return JsonResponse({"message": "Request body must contain field(s): `inputImages.`"}, status=400)
        # except Exception as e:
        #     return JsonResponse({"message": f"An unexpected error occurred: {e}"}, status=500)


# expected input: refImage: img Url, images: [{img id, img url, img width, img height}]
# expected output: galleryImages: [{img id, img width, img height, img x, img y, rotation=0}]
@csrf_exempt
def imagePositions_kmeans(request):
    if request.method == 'POST':
        data = JSONParser().parse(request)
        try:
            serializerInput = InputImageSerializer(data=data['inputImages'], many=True)
            seralizerRef = RefImageSerializer(data=data)
            if not serializerInput.is_valid():
                return JsonResponse({"message":serializerInput.errors}, status=400)
            if not seralizerRef.is_valid():
                print(seralizerRef.errors)
                return JsonResponse({"message":seralizerRef.errors}, status=400)
            result = computePositionsKmeans(seralizerRef.data, serializerInput.data)
            serializedResults = OutputImageSerializer(result, many=True)
            return JsonResponse(serializedResults.data, status=200, safe=False)
        except HTTPError as error:
            return JsonResponse({"message": error.reason}, status=404)
        except KeyError:
            return JsonResponse({"message": "Request body must contain field(s): `inputImages`, `refImage`"}, status=400)
        except UnidentifiedImageError:
            return JsonResponse({"message": "Cannot open and read refImage. Make sure it is in the correct format (base 64 encoding)."}, status=400)
        except _param_validation.InvalidParameterError:
            return JsonResponse({"message": "Must have at least 1 colour in ref image (other than white)."}, status=400)
        except ValueError:
            return JsonResponse({"message": "Make sure the number of input images is greater than or equal to the number of distinct colours in the ref image."}, status=400)
        except ImagePositionsError as error:
            return JsonResponse({"message": error.message}, status=400)
        except Exception as e:
            return JsonResponse({"message": f"An unexpected error occurred: {e}"}, status=500)

# expected input: inputImage: img Url, tags: [string]
# expected output: title: string, description: string, tags: [string]
@csrf_exempt
def imageInfo_generate(request):
    print(request)
    if request.method == 'POST':
        try:
            data = JSONParser().parse(request)
            img_url = data["img"]
            tags = data["tags"]
            info = generate_info(img_url, tags)
            return JsonResponse(info, status=200)
        except HTTPError as error:
            return JsonResponse({"message": error.reason}, status=404)
        except IndexError:
            return JsonResponse({"message": "Cannot open and read image. Make sure it is in the correct format (base 64 encoding or uploaded to backend)."}, status=400)
        except ValueError:
            return JsonResponse({"message": "Tags must be a valid array."}, status=400)
        except KeyError:
            return JsonResponse({"message": "Request body must contain field(s): `img`, `tags`"}, status=400)
        except Exception as e:
            return JsonResponse({"message": f"An unexpected error occurred: {e}"}, status=500)
