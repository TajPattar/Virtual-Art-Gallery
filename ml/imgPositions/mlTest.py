# from https://github.com/mlfoundations/open_clip

import math
import torch
from PIL import Image
import open_clip
from sklearn import manifold
from sklearn import decomposition
import numpy as np
import urllib.request
from imgPositions.models import OutImage
from ml.utils import urlToDockerVersion

def computePositionsTheme(inputImages):
    model, _, preprocess = open_clip.create_model_and_transforms('ViT-B-32', pretrained='laion2b_s34b_b79k')
    model.eval()  # model in train mode by default, impacts some models with BatchNorm or stochastic depth active

    images = []
    imageFeatures = []
    allImagesWidth = []
    allImagesHeight = []

    # NOTE: use host.docker.internal rather than localhost if using docker! 
    # ref: https://stackoverflow.com/questions/55311465/what-url-can-docker-container-a-use-to-access-another-docker-container-b-same-d
    for img in inputImages:
        with urllib.request.urlopen(urlToDockerVersion(img['imageUrl'])) as url:
            openedImg = Image.open(url)
            images.append(preprocess(openedImg).unsqueeze(0))
            allImagesWidth.append(img['width'])
            allImagesHeight.append(img['height'])

    # encode images to get features
    with torch.no_grad(), torch.autocast("cuda"):
        for img in images:
            temp = model.encode_image(img)
            temp /= temp.norm(dim=-1, keepdim=True)
            imageFeatures.append(temp[0])

    X = np.array(imageFeatures)

    # perform TSNE to project image features onto 2d space
    # TODO: experiment with different perplexity
    X_embedded = manifold.TSNE(n_components=2, learning_rate='auto',
                    init='random', perplexity=(len(inputImages) / 2)).fit_transform(X)

    max_X = max(X_embedded[:, 0])
    min_X = min(X_embedded[:, 0])
    max_Y = max(X_embedded[:, 1])
    min_Y = min(X_embedded[:, 1])

    width = abs(max_X) + abs(min_X)
    height = abs(max_Y) + abs(min_Y)
    
    averageImageWidth = np.median(np.array(allImagesWidth))
    averageImageLength = np.median(np.array(allImagesHeight))
    targetWidth = math.floor(averageImageWidth * len(inputImages))
    targetHeight = math.floor(averageImageLength * len(inputImages))

    x, y = X_embedded.shape

    outputPositions = []

    # this method uses TSNE as absolute positioning of image
    # can also consider "relative" positioning of images in a grid
    # note that TSNE returns negative values, which would be clipped in image canvas
    # but this won't be a problem for our app
    for i in range(x):
        x, y = math.floor((X_embedded[i][0]) / width * targetWidth / 2), math.floor((X_embedded[i][1]) / height * targetHeight / 2) 
        outputPositions.append(OutImage(inputImages[i]['imageId'], inputImages[i]['width'], inputImages[i]['height'], x, y, 0))
    return outputPositions