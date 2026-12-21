from django.db.models import Count, Q
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Task
from .serializers import TaskSerializer


class TaskViewSet(viewsets.ModelViewSet):
    """
    CRUD for tasks plus `toggle` and `stats` helper actions.

    Security: get_queryset() only ever returns the logged-in user's tasks,
    so retrieving/updating/deleting someone else's task yields a 404.
    """

    serializer_class = TaskSerializer

    def get_queryset(self):
        queryset = Task.objects.filter(owner=self.request.user)

        # Filtering and search only make sense on the list endpoint.
        if self.action != "list":
            return queryset

        params = self.request.query_params
        search = params.get("search", "").strip()
        status_value = params.get("status", "").strip()
        priority = params.get("priority", "").strip()

        if search:
            queryset = queryset.filter(title__icontains=search)
        if status_value in Task.Status.values:
            queryset = queryset.filter(status=status_value)
        if priority in Task.Priority.values:
            queryset = queryset.filter(priority=priority)
        return queryset

    def perform_create(self, serializer):
        # The owner is never taken from client input.
        serializer.save(owner=self.request.user)

    @action(detail=True, methods=["patch"])
    def toggle(self, request, pk=None):
        task = self.get_object()
        task.toggle_status()
        return Response(self.get_serializer(task).data, status=status.HTTP_200_OK)

    @action(detail=False, methods=["get"])
    def stats(self, request):
        counts = Task.objects.filter(owner=request.user).aggregate(
            total=Count("id"),
            pending=Count("id", filter=Q(status=Task.Status.PENDING)),
            in_progress=Count("id", filter=Q(status=Task.Status.IN_PROGRESS)),
            completed=Count("id", filter=Q(status=Task.Status.COMPLETED)),
        )
        return Response(counts, status=status.HTTP_200_OK)
