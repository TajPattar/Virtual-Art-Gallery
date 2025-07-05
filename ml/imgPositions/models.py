class OutImage(object):
    def __init__(self, imageId, width, height, positionX, positionY, created=None):
        self.imageId = imageId
        self.width = width
        self.height = height
        self.positionX = positionX
        self.positionY = positionY
        self.rotation = 0
        # self.created = created or datetime.now()