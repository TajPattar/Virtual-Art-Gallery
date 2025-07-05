# remove this later
DOCKER_BACKEND_URL = "http://host.docker.internal:"
# RUNNING_DOCKER = True
RUNNING_DOCKER = False

# very naive url cleaning
def urlToDockerVersion(url):
    if (RUNNING_DOCKER):
        return DOCKER_BACKEND_URL + url.split(":")[2]
    else:
        return url
