import os
# importing necessary functions from dotenv library
from dotenv import load_dotenv
# loading variables from .env file
load_dotenv() 

# remove this later
DOCKER_BACKEND_URL = "http://host.docker.internal:"

# very naive url cleaning
def urlToDockerVersion(url):
    if (os.getenv("RUNNING_DOCKER")):
        return DOCKER_BACKEND_URL + url.split(":")[2]
    else:
        return url
