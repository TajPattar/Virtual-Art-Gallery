# 1: identify the different number of groups in the reference image (diff colour = diff group)

# 2: block out different regions in the ref image (again by colour, ignore anything where alpha = 0) => read pixel by pixel?

# 3: perform k-means -> group small photos into k groups

# 4: for each group, fill regions with images 
# Q: what is fill order? top left to bottom right?
# Q: how big should images be? how are group pixels split?

from sklearn.cluster import KMeans
import numpy as np
import torch
from PIL import Image
import glob, os
import open_clip
from sklearn import manifold
from sklearn import decomposition
import numpy as np
import kagglehub

def kmeans():
    model, _, preprocess = open_clip.create_model_and_transforms('ViT-B-32', pretrained='laion2b_s34b_b79k')
    model.eval()  # model in train mode by default, impacts some models with BatchNorm or stochastic depth active
    tokenizer = open_clip.get_tokenizer('ViT-B-32')

    imagesNames = []
    images = []
    imageFeatures = []
    probs = []
    # tagList = ["green", "purple", "yellow", "blue", "orange"]
    # tags = tokenizer(tagList)

    # load in images
    # dataset from: https://www.kaggle.com/datasets/ikarus777/best-artworks-of-all-time?resource=download
    # path = kagglehub.dataset_download("ikarus777/best-artworks-of-all-time")

    # path = kagglehub.dataset_download("anshtanwar/pets-facial-expression-dataset")

    path = kagglehub.dataset_download("aseemdandgaval/23-pet-breeds-image-classification")

    counter = 0
    # for file in glob.glob('../Images/Mosaic-Images/*'):
    # for file in glob.glob(path + '/images/images/Vincent_van_Gogh/*'):
    # for file in glob.glob(path + '/happy/*'):
    # for file in glob.glob(path + '/Pet_Breeds/abyssinian/*'):
    #     images.append(preprocess(Image.open(file)).unsqueeze(0))
    #     imagesNames.append(file)
    #     counter += 1
    #     if (counter == 1500 // 3):
    #         break

    for folder in glob.glob(path + '/Pet_Breeds/*'):
        if (counter == 3000):
            break
        for file in glob.glob(folder + '/*'):
            images.append(preprocess(Image.open(file)).unsqueeze(0))
            imagesNames.append(file)
            counter += 1
            if (counter == 3000):
                break

    # perform kmeans
    with torch.no_grad(), torch.autocast("cuda"):
        # text_features = model.encode_text(tags)
        # text_features /= text_features.norm(dim=-1, keepdim=True)

        for img in images:
            temp = model.encode_image(img)
            temp /= temp.norm(dim=-1, keepdim=True)
            imageFeatures.append(temp[0])
            # probs.append((100.0 * temp @ text_features.T).softmax(dim=-1))
        # text_probs = (100.0 * image_features @ text_features.T).softmax(dim=-1)

    # print("Label probs:", text_probs) 
    X = np.array(imageFeatures)

    X_embedded = manifold.TSNE(n_components=2, learning_rate='auto',
                    init='random', perplexity=50).fit_transform(X)

    kmeans = KMeans(n_clusters=3, random_state=0, n_init="auto").fit(X_embedded)

    # sort each image into a different array for easy retrieval (bad)
    red = []
    blue = []
    green = []

    for i in range(len(kmeans.labels_)):
        if kmeans.labels_[i] == 0:
            red.append(i)
        elif kmeans.labels_[i] == 1:
            blue.append(i)
        else:
            green.append(i)

    # 2: block out different regions in the ref image (again by colour, ignore anything where alpha = 0) => read pixel by pixel?
    def load_image(source : str) -> np.ndarray:
        ''' Opens an image from specified source and returns a numpy array with image rgb data
        '''
        with Image.open(source) as im:
            im_arr = np.asarray(im)
        return im_arr

    ref_img_arr = load_image('../example3_spaced.png')
    ref_img = Image.fromarray(ref_img_arr)

    width = ref_img_arr.shape[0]
    height = ref_img_arr.shape[1]

    target_res = (50, 50)

    mos_template = ref_img_arr[::(height//target_res[0]),::(width//target_res[1])]

    canvas = Image.new('RGB', (7000, 7000))

    nextRed = 0
    nextBlue = 0
    nextGreen = 0
    for i in range(target_res[0]):
        for j in range(target_res[1]):
            square = mos_template[i][j]
            # very naive colour identifier for now
            if square[3] > 255//2: # if alpha is 0, we ignore this square
                # print(square)
                if square[0] >= square[1] and square[0] >= square[2]:
                    # print("red")
                    if nextRed >= len(red):
                        print("out of red")
                        continue
                    x, y = j * 100, i * 100 # remember organized by rows -> cols, so need to flip here
                    im = Image.open(imagesNames[red[nextRed]])
                    im = im.resize((100, 100))
                    canvas.paste(im, (x,y)) 
                    nextRed += 1
                elif square[1] >= square[0] and square[1] >= square[2]:
                    # print("green")
                    if nextGreen >= len(green):
                        print("out of green")
                        continue
                    x, y = j * 100, i * 100 # remember organized by rows -> cols, so need to flip here
                    im = Image.open(imagesNames[green[nextGreen]])
                    im = im.resize((100, 100))
                    canvas.paste(im, (x,y)) 
                    nextGreen += 1
                else:
                    # print("blue")
                    if nextBlue >= len(blue):
                        print("out of blue")
                        continue
                    x, y = j * 100, i * 100 # remember organized by rows -> cols, so need to flip here
                    im = Image.open(imagesNames[blue[nextBlue]])
                    im = im.resize((100, 100))
                    canvas.paste(im, (x,y)) 
                    nextBlue += 1
                
    canvas.save('../Images/Exports/kmeans_pet_50resflower_spaced.png')

    return
