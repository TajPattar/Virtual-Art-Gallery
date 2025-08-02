from sklearn.cluster import KMeans
import numpy as np
import torch
from PIL import Image
import open_clip
import numpy as np
import math
import urllib.request
from imgPositions.models import OutImage
from imgPositions.exceptions import ImagePositionsError
from ml.utils import urlToDockerVersion
import base64
from io import BytesIO
from PIL import UnidentifiedImageError
import extcolors

# NOTE: refimage should be of png quality, because jpg suffers image compression/noisiness issues
def computePositionsKmeans(refImageUrl, inputImages):
    model, _, preprocess = open_clip.create_model_and_transforms('ViT-B-32', pretrained='laion2b_s34b_b79k')
    model.eval()  # model in train mode by default, impacts some models with BatchNorm or stochastic depth active

    # --- 1: identify the different number of groups in the reference image (diff colour = diff group)

    # make sure to remove extra stuff attached by canvas.to_url()!!! ref: https://stackoverflow.com/questions/15685698/getting-binary-base64-data-from-html5-canvas-readasbinarystring
    # ref for reading base 64 in pillow: https://stackoverflow.com/questions/26070547/decoding-base64-from-post-to-use-in-pil
    # ref for padding: https://stackoverflow.com/questions/2941995/python-ignore-incorrect-padding-error-when-base64-decoding
    if ';base64,' not in refImageUrl.get("refImage"):
        raise UnidentifiedImageError()

    im_bytes = base64.b64decode(refImageUrl.get("refImage").split(';base64,')[1] + '==', validate=False)
    im_file = BytesIO(im_bytes)  # convert image to file-like object
    refImage = Image.open(im_file)   # img is now PIL Image object
    refImage = refImage.convert('RGB')
    # refImage.save("out_unsized.png")

    # figure out diff number of colours 
    baseColors, pixel_count = extcolors.extract_from_image(refImage, tolerance=50)
    # print(baseColors)
    # baseColors = refImage.getcolors()

    # note: if there are too many colors (> 256), getcolors() returns none
    # throw an error for now, maybe can fix if import another library (like https://pypi.org/project/extcolors/) later
    # if baseColors == None:
    #     raise ImagePositionsError("Too many colors in ref image. Make sure the number of distinct colours is less than 256.")
    # totalPixels = refImage.width * refImage.height

    white = (0, 0, 0)
    for c in baseColors:
        if sum(c[0]) > sum(white):
            white = c[0]

    numWhitePixels = sum(c[1] for c in baseColors if c[0] == white)
    if numWhitePixels == pixel_count:
        raise ImagePositionsError("Must have at least 1 colour in ref image (other than white).")

    # note: count & rgb is flipped in extcolors vs in PIL
    numUniqueColors = [c[0] for c in baseColors if c[1] / (pixel_count - numWhitePixels) > 0.05] # very naive algorithm: discard color if less than 5% presence
    print(len(numUniqueColors))
    palette = Image.new('P', (16, 16))
    palette.putpalette([v for c in numUniqueColors for v in c])

    # preprocess image
    refImage = refImage.quantize(palette=palette, dither=Image.Dither.NONE)
    # refImage.save("out_unsized.png")

    # grab colour freq and the simplified palette
    colors = refImage.getcolors()
    palette = refImage.palette.colors
    numGroups = len(colors) - 1

    white = (0, 0, 0)
    for c in palette:
        if sum(c) > sum(white):
            white = c

    # --- 2: perform k-means -> group small photos into k groups
    # read in input images
    images = []
    for img in inputImages:
        with urllib.request.urlopen(urlToDockerVersion(img.get('imageUrl'))) as url:
            openedImg = Image.open(url)
            images.append(preprocess(openedImg).unsqueeze(0))

    # encode each image
    imageFeatures = []
    with torch.no_grad(), torch.autocast("cuda"):
        for img in images:
            temp = model.encode_image(img)
            temp /= temp.norm(dim=-1, keepdim=True)
            imageFeatures.append(temp[0])

    X = np.array(imageFeatures)

    # group images using kmeans
    # performing TSNE/PCA probably unecessary
    kmeans = KMeans(n_clusters=numGroups, random_state=0, n_init="auto").fit(X)

    # --- 3: assign color groups to kmeans groups
    # naively assign colours by kmeans group by pixels/images available (via sorting)
    # in the future, should dynamically adjust resolution of those regions to match kmean groups somehow?

    kmeans_groups_ranked = []
    for i in range(numGroups):
        kmeans_groups_ranked.append([])

    for i in range(len(kmeans.labels_)):
        label = kmeans.labels_[i]
        kmeans_groups_ranked[label].append(i)

    # ref for sorting: https://www.geeksforgeeks.org/python/sort-in-python/
    kmeans_groups_ranked = sorted(kmeans_groups_ranked, key=len)
    colors_ranked = sorted([c for c in colors if palette[white] != c[1]], key=lambda x: x[0])

    # reorder kmeans based on group size -> color
    new_kmeans_groups = []
    for c in [c for c in colors if palette[white] != c[1]]:
        new_kmeans_groups.append(kmeans_groups_ranked[colors_ranked.index(c)])

    kmeans_groups_ranked = new_kmeans_groups

    # very naive approximation to fill as many pixels as possible (though sometimes still runs out)
    # results in some images not being used
    # reduceFactors = []
    # for i in range(len(kmeans_groups_ranked)):
    #     reduceFactors.append(math.sqrt(len(kmeans_groups_ranked[i]) / [c for c in colors if palette[white] != c[1]][i][0]))

    # reduceFactor = min(reduceFactors)
    reduceFactor = math.sqrt(len(inputImages) / (pixel_count - numWhitePixels))
    refImage = resizeImage(reduceFactor, refImage)
    # refImage.save("out.png")

    groupCounters = []
    for i in range(len(colors) -1):
        groupCounters.append(0)

    # --- 4: calculate actual input image positions and dimensions (?)
    # important note: since we applied quantization and it's an RGB image, the resulting image is now P formatted!
    # i.e. the array will be numbers corresponding to colours in palette
    ref_img_arr = np.asarray(refImage)
    outputPositions = [None] * len(inputImages)
    discardedSquares = []

    for i in range(refImage.height):
        for j in range(refImage.width):
            square = ref_img_arr[i][j]
            if square != palette[white]: # if square is white, ignore. Otherwise, we place an image over it
                # adjust square index, since we removed white
                if square > palette[white]:
                    square = square - 1
                if groupCounters[square] >= len(kmeans_groups_ranked[square]):
                    # print("Ran out of colour: " + str(square))
                    discardedSquares.append((i, j))
                    continue
                currImageIndex = kmeans_groups_ranked[square][groupCounters[square]]
                positionImageHelper(currImageIndex, inputImages, outputPositions, refImage, i, j)
                groupCounters[square] += 1

    # try to just place the remaining images
    remainingImages = []
    for i in range(len(kmeans_groups_ranked)):
        remainingImages += kmeans_groups_ranked[i][groupCounters[i]:]
    print(len(remainingImages))
    print(len(discardedSquares))
    discardCount = 0
    for (i, j) in discardedSquares:
        if discardCount == len(remainingImages):
            break
        currImageIndex = remainingImages[discardCount]
        positionImageHelper(currImageIndex, inputImages, outputPositions, refImage, i, j)
        discardCount += 1
    starting_i = -1
    starting_j = 1
    for i in range(len(remainingImages) - discardCount):
        if discardCount == len(remainingImages):
            break
        currImageIndex = remainingImages[discardCount]
        positionImageHelper(currImageIndex, inputImages, outputPositions, refImage, starting_i, starting_j)
        discardCount += 1
        starting_j += 1
    # print(len(outputPositions))
    return outputPositions

def positionImageHelper(currImageIndex, inputImages, outputPositions, refImage, i, j):
    currentImage = inputImages[currImageIndex]
    x, y = (j + refImage.height / 2) * currentImage['height'], -1 * (i - refImage.width / 2) * currentImage['width'] # remember organized by rows -> cols, so need to flip here
    outputPositions[currImageIndex] = OutImage(currentImage['imageId'], currentImage['width'], currentImage['height'], x, y, 0)

def resizeImage(reduceFactor, refImage):
    targetWidth = math.ceil(refImage.width * reduceFactor)
    targetHeight = math.ceil(refImage.height * reduceFactor)
    return refImage.resize([targetWidth, targetHeight], Image.Resampling.LANCZOS)