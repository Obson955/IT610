import pytest
from django.test.client import Client

@pytest.fixture
def client():
    return Client()

def pytest_addoption(parser):
    parser.addoption("--no-headless", action="store_true", default=False)