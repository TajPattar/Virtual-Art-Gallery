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
from ml.dockerEnv.dockerenv import urlToDockerVersion

def computePositionsTheme(inputImages):
    model, _, preprocess = open_clip.create_model_and_transforms('ViT-B-32', pretrained='laion2b_s34b_b79k')
    model.eval()  # model in train mode by default, impacts some models with BatchNorm or stochastic depth active

    images = []
    imageFeatures = []
    maxImageSize = 0

    # note: use host.docker.internal rather than localhost if using docker! https://stackoverflow.com/questions/55311465/what-url-can-docker-container-a-use-to-access-another-docker-container-b-same-d

    for img in inputImages:
        print(urlToDockerVersion(img['imageUrl']))
        with urllib.request.urlopen(urlToDockerVersion(img['imageUrl'])) as url:
            openedImg = Image.open(url)
            if (openedImg.width > maxImageSize):
                maxImageSize = openedImg.width
            if (openedImg.height > maxImageSize):
                maxImageSize = openedImg.height
            images.append(preprocess(openedImg).unsqueeze(0))

    with torch.no_grad(), torch.autocast("cuda"):
        for img in images:
            temp = model.encode_image(img)
            temp /= temp.norm(dim=-1, keepdim=True)
            imageFeatures.append(temp[0])

    X = np.array(imageFeatures)

    # skip this for now
    # pca = decomposition.PCA(n_components=3)
    # X_PCA = pca.fit(X)

    X_embedded = manifold.TSNE(n_components=2, learning_rate='auto',
                    init='random', perplexity=(len(inputImages) / 2)).fit_transform(X)

    max_X = max(X_embedded[:, 0])
    min_X = min(X_embedded[:, 0])
    max_Y = max(X_embedded[:, 1])
    min_Y = min(X_embedded[:, 1])

    width = abs(max_X) + abs(min_X)
    height = abs(max_Y) + abs(min_Y)
    
    targetWidth = math.floor(10 * len(inputImages))
    targetHeight = math.floor(10 * len(inputImages))

    x, y = X_embedded.shape

    outputPositions = []

    # this method uses TSNE as absolute positioning of image
    # can also consider "relative" positioning of images in a grid
    # note that TSNE returns negative values, which would be clipped in image canvas
    # but this won't be a problem for our app
    for i in range(x):
        x, y = math.floor((X_embedded[i][0] + abs(min_X)) / width * targetWidth), math.floor((X_embedded[i][1] + abs(min_Y)) / height * targetHeight) 
        outputPositions.append(OutImage(inputImages[i]['imageId'], inputImages[i]['width'], inputImages[i]['height'], x, y))
    return outputPositions