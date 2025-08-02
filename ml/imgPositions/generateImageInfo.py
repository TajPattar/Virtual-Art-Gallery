import torch
from PIL import Image, UnidentifiedImageError
import open_clip
import base64
from io import BytesIO
from transformers import BlipProcessor, BlipForConditionalGeneration
import urllib.request
import string
from ml.utils import urlToDockerVersion
stop_words = {
    'a', 'an', 'the', 'and', 'or', 'but', 'if', 'while', 'with',
    'to', 'from', 'in', 'on', 'for', 'of', 'at', 'by', 'is', 'it',
    'this', 'that', 'as', 'are', 'was', 'were', 'be'
}

# model to generate title and description
processor = BlipProcessor.from_pretrained("Salesforce/blip-image-captioning-base", use_fast=True)
model = BlipForConditionalGeneration.from_pretrained("Salesforce/blip-image-captioning-base")

# create model to generate tags
model_tags, _, preprocess = open_clip.create_model_and_transforms('ViT-B-32', pretrained='laion2b_s34b_b79k')

def generate_info(img, possible_tags, similarity_threshold=0.24):
    # Decode image or link to image
    if ';base64,' in img:
        im_bytes = base64.b64decode(img.split(';base64,')[1] + '==', validate=False)
        image = Image.open(BytesIO(im_bytes)).convert('RGB')
    else:
        with urllib.request.urlopen(urlToDockerVersion(img)) as url:
            image = Image.open(url).convert('RGB')
    
    if not isinstance(possible_tags, list) or len(possible_tags) < 5:
        raise ValueError()


    # generate title
    title_inputs = processor(image, return_tensors="pt", text = "an image showing")

    # generate description
    desc_inputs = processor(image, return_tensors="pt")

    with torch.no_grad():
        title_output = model.generate(**title_inputs)
        desc_output = model.generate(**desc_inputs)
        
    # process results
    title = processor.decode(title_output[0], skip_special_tokens=True)
    title = title.replace("an image showing", "").strip()
    title_key_words = [word for word in title.split() if word.lower() not in stop_words]
    title = title.replace(" ' ", "'")

    description = processor.decode(desc_output[0], skip_special_tokens=True)
    description_key_words = [word for word in description.split() if word.lower() not in stop_words]

    tokenizer = open_clip.get_tokenizer('ViT-B-32')
    image_input = preprocess(image).unsqueeze(0)
    considered_tags = list(set(possible_tags + title_key_words + description_key_words))
    text_inputs = tokenizer(considered_tags)

    with torch.no_grad():
        image_features = model_tags.encode_image(image_input)
        text_features = model_tags.encode_text(text_inputs)

        image_features /= image_features.norm(dim=-1, keepdim=True)
        text_features /= text_features.norm(dim=-1, keepdim=True)

        similarity = (image_features @ text_features.T).squeeze(0)

    all_tags = [(considered_tags[i], similarity[i].item()) for i in range(len(considered_tags))]
    all_tags.sort(key=lambda x: x[1], reverse=True)
    
    # Filter tags by threshold
    matching_tags = [tag for tag in all_tags if tag[1] >= similarity_threshold]

    # Return minimum of at least 2 tags
    if len(matching_tags) < 2:
        tags = [tag for tag, _ in all_tags[:2]]
    else:
        tags = [tag for tag, _ in matching_tags]

    return {
        "title": string.capwords(title),
        "description": description,
        "tags": tags
    }