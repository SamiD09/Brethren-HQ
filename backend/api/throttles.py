from rest_framework.throttling import UserRateThrottle


class GitHubReposThrottle(UserRateThrottle):
    scope = 'github_repos'


class OGImageThrottle(UserRateThrottle):
    scope = 'og_image'


class FileUploadThrottle(UserRateThrottle):
    scope = 'file_upload'


class ProxyThrottle(UserRateThrottle):
    scope = 'iframe_proxy'
