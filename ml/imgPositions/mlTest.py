# from https://github.com/mlfoundations/open_clip

import math
import torch
from PIL import Image
import glob, os
import open_clip
from sklearn import manifold
from sklearn import decomposition
import numpy as np
import kagglehub

# dataset from: https://www.kaggle.com/datasets/ikarus777/best-artworks-of-all-time?resource=download
path = kagglehub.dataset_download("ikarus777/best-artworks-of-all-time")

def computePositions(inputImages):
    model, _, preprocess = open_clip.create_model_and_transforms('ViT-B-32', pretrained='laion2b_s34b_b79k')
    model.eval()  # model in train mode by default, impacts some models with BatchNorm or stochastic depth active

    imagesNames = []
    images = []
    imageFeatures = []

    counter = 0
    # for file in glob.glob('../Images/Mosaic-Images/*'):
    for file in glob.glob(path + '/images/images/Vincent_van_Gogh/*'):
        images.append(preprocess(Image.open(file)).unsqueeze(0))
        imagesNames.append(file)
        counter += 1
        if (counter == 500):
            break

    with torch.no_grad(), torch.autocast("cuda"):
        for img in images:
            temp = model.encode_image(img)
            temp /= temp.norm(dim=-1, keepdim=True)
            imageFeatures.append(temp[0])

    X = np.array(imageFeatures)

    X_embedded = manifold.TSNE(n_components=2, learning_rate='auto',
                    init='random', perplexity=50).fit_transform(X)
    
    max_X = max(X_embedded[:, 0])
    min_X = min(X_embedded[:, 0])
    max_Y = max(X_embedded[:, 1])
    min_Y = min(X_embedded[:, 1])

    width = abs(max_X) + abs(min_X)
    height = abs(max_Y) + abs(min_Y)
    
    canvas = Image.new('RGB', (5000, 5000))

    x, y = X_embedded.shape


    # this method uses TSNE as absolute positioning of image
    # can also consider "relative" positioning of images in a grid
    # note that TSNE returns negative values, which would be clipped in image canvas
    # but this won't be a problem for our app
    for i in range(x):
        x, y = math.floor((X_embedded[i][0] + abs(min_X)) / width * 5000), math.floor((X_embedded[i][1] + abs(min_Y)) / height * 5000) 
        im = Image.open(imagesNames[i])
        im = im.resize((100, 100))
        canvas.paste(im, (x,y)) 
    canvas.save('./export_withoutPCA.png')

# computePositions("a")