"""Custom DRF exception handler so every error has the same JSON shape."""

from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    """
    Wrap DRF's default handler and return errors as:

        {"message": "<human readable summary>", "errors": <details or null>}
    """
    response = exception_handler(exc, context)
    if response is None:
        return None  # Unhandled exceptions become a normal 500 response.

    data = response.data
    if isinstance(data, dict) and "detail" in data:
        message, errors = str(data["detail"]), None
    else:
        message, errors = "Validation failed.", data

    response.data = {"message": message, "errors": errors}
    return response
