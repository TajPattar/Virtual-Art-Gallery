# using this example as ref: https://medium.com/@aarongrove/creating-image-mosaics-with-python-8e4c25dd9bf9
# other examples:
# - https://stackoverflow.com/questions/57963870/i-need-to-make-a-mosaic-but-very-simple
# - https://www.geeksforgeeks.org/python/implementing-photomosaics/

# 1: determine how many squares we cut big image up into, based on number of small images provided
# Q: if not enough images, then what happens? -> leave as blank for now? Exclude some smaller images and lower resolution?

# 2: perform mean pooling cut sections of big image
# example uses pooling of RGB, but maybe can use image embedding?

# 3: naive/greedy - for each pooled section of big image, assign the most similar small image to it
# Q: what about holistic similarity metric, instead of greedy? -> beam search?
# Or maybe instead of section <- most like image, go image -> most like section?
# example uses a KDTree, and goes section -> image

# 4: return all assigned positions of small images