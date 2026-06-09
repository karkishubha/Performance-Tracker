from __future__ import annotations

import os

from django.core.files.storage import Storage
from storages.backends.s3boto3 import S3Boto3Storage


class ConfiguredStorageRequired(Storage):
    def _save(self, name, content):
        raise RuntimeError("Object storage is not configured. Set STORAGE_PROVIDER and bucket credentials.")

    def exists(self, name):
        return False


class ObjectStorage(S3Boto3Storage):
    location = os.environ.get("STORAGE_LOCATION", "")
    default_acl = "private"


class DynamicObjectStorage(Storage):
    def __init__(self):
        provider = os.environ.get("STORAGE_PROVIDER", "").lower()
        self._delegate = ObjectStorage() if provider in {"s3", "r2", "b2"} else ConfiguredStorageRequired()

    def _save(self, name, content):
        return self._delegate._save(name, content)

    def exists(self, name):
        return self._delegate.exists(name)

    def delete(self, name):
        return self._delegate.delete(name)

    def url(self, name):
        return self._delegate.url(name)

    def open(self, name, mode="rb"):
        return self._delegate.open(name, mode)


def public_storage():
    provider = os.environ.get("STORAGE_PROVIDER", "").lower()
    if provider in {"s3", "r2", "b2"}:
        return ObjectStorage()
    return ConfiguredStorageRequired()


def evidence_storage():
    return public_storage()
