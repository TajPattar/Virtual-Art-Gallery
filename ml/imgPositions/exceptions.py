# ref for custom exceptions: https://www.geeksforgeeks.org/python/define-custom-exceptions-in-python/

class ImagePositionsError(Exception):

    def __init__(self, message):
        self.message = message
        super().__init__(self.message) # inherit from Exception class, so need to init super