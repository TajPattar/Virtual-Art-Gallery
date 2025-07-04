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

def computePositionsTheme(inputImages):
    model, _, preprocess = open_clip.create_model_and_transforms('ViT-B-32', pretrained='laion2b_s34b_b79k')
    model.eval()  # model in train mode by default, impacts some models with BatchNorm or stochastic depth active

    images = []
    imageFeatures = []
    maxImageSize = 0

    for img in inputImages:
        with urllib.request.urlopen(img['imageUrl']) as url:
            openedImg = Image.open(url)
            if (openedImg.width // 20 > maxImageSize):
                maxImageSize = openedImg.width // 20
            if (openedImg.height // 20 > maxImageSize):
                maxImageSize = openedImg.height // 20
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
    
    # canvas = Image.new('RGB', (targetWidth + targetWidth // 2, targetHeight + targetHeight // 2))

    x, y = X_embedded.shape

    outputPositions = []

    # this method uses TSNE as absolute positioning of image
    # can also consider "relative" positioning of images in a grid
    # note that TSNE returns negative values, which would be clipped in image canvas
    # but this won't be a problem for our app
    for i in range(x):
        x, y = math.floor((X_embedded[i][0] + abs(min_X)) / width * targetWidth), math.floor((X_embedded[i][1] + abs(min_Y)) / height * targetHeight) 
        outputPositions.append(OutImage(inputImages[i]['imageId'], inputImages[i]['width'], inputImages[i]['height'], x, y))
        # x, y = math.floor((X_embedded[i][0] + abs(min_X)) / width), math.floor((X_embedded[i][1] + abs(min_Y)) / height) 
        # im = Image.open(inputImages[i])
        # im = im.resize([im.width // 20, im.height // 20])
        # im = im.resize([10, 10])
        # canvas.paste(im, (x,y)) 
    # canvas.save('../Images/Exports/export_withoutPCA_250.png')
    return outputPositions


# dataset from: https://www.kaggle.com/datasets/ikarus777/best-artworks-of-all-time?resource=download
# path = kagglehub.dataset_download("ikarus777/best-artworks-of-all-time")

# imgUrls = []
# maxCount = 250
# counter = 0

# for file in glob.glob(path + '/images/images/Vincent_van_Gogh/*'):
#     imgUrls.append(file)
#     counter += 1
#     if (counter == maxCount):
#         break

# computePositionsTheme(imgUrls)