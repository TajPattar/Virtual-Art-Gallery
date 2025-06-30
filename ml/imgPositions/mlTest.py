# from https://github.com/mlfoundations/open_clip

import torch
from PIL import Image
import open_clip
from sklearn import manifold
from sklearn import decomposition
import numpy as np
# import matplotlib.pyplot as plt

def computePositions(inputImages):
    model, _, preprocess = open_clip.create_model_and_transforms('ViT-B-32', pretrained='laion2b_s34b_b79k')
    model.eval()  # model in train mode by default, impacts some models with BatchNorm or stochastic depth active
    tokenizer = open_clip.get_tokenizer('ViT-B-32')

    imagesNames = []
    images = []
    imageFeatures = []
    probs = []
    tagList = ["green", "purple", "yellow", "blue", "orange"]
    tags = tokenizer(tagList)

    for i in range(10):
        imagesNames.append("imgPositions/images/" + str(i) + ".png")
        images.append(preprocess(Image.open(imagesNames[i])).unsqueeze(0))

    with torch.no_grad(), torch.autocast("cuda"):
        text_features = model.encode_text(tags)
        text_features /= text_features.norm(dim=-1, keepdim=True)

        for img in images:
            temp = model.encode_image(img)
            temp /= temp.norm(dim=-1, keepdim=True)
            imageFeatures.append(temp[0])
            probs.append((100.0 * temp @ text_features.T).softmax(dim=-1))
        # text_probs = (100.0 * image_features @ text_features.T).softmax(dim=-1)

    # print("Label probs:", text_probs) 
    # print(image_features)
    # list = [image_features[0], image2_features[0]]
    X = np.array(imageFeatures)

    pca = decomposition.PCA(n_components=3)
    X_PCA = pca.fit(X)
    # print(X_PCA.components_.shape)
    # print(X_PCA.feature_names_in_)

    # print(X.shape)
    # print(X)
    X_embedded = manifold.TSNE(n_components=2, learning_rate='auto',
                    init='random', perplexity=3).fit_transform(X)
    
    for i in range(10):
        print(X_embedded[i])

    # print(X_embedded.shape)
    # print(X_embedded)
    # fig, ax = plt.subplots()
    # ax.scatter(X_embedded[:, 0], X_embedded[:, 1]) # first column of Z as the x-axis and the second column of Z as the y-axis
    # for i in range(10):
        # xy = X_embedded[i, [0, 1]]
        # ax.annotate(str(i) + ": " + tagList[np.array(probs[i]).argmax()], xy=xy)
    # savefig("animals_PCA.png", fig)
    # print(fig)

    # plt.show()
    # plt.close(fig)

# computePositions("a")