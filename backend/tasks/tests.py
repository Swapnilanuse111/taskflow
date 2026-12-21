from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Task

User = get_user_model()


class TaskAPITestBase(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user("alice", "alice@example.com", "StrongPass123")
        self.other = User.objects.create_user("bob", "bob@example.com", "StrongPass123")
        self.client.force_authenticate(self.user)
        self.list_url = reverse("task-list")

    def make_task(self, owner=None, **kwargs):
        defaults = {"title": "Sample task"}
        defaults.update(kwargs)
        return Task.objects.create(owner=owner or self.user, **defaults)

    def detail_url(self, task):
        return reverse("task-detail", args=[task.id])


class TaskCrudTests(TaskAPITestBase):
    def test_create_task(self):
        payload = {
            "title": "Write report",
            "description": "Quarterly",
            "priority": "high",
            "due_date": "2030-01-31",
        }
        response = self.client.post(self.list_url, payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        task = Task.objects.get(id=response.data["id"])
        self.assertEqual(task.owner, self.user)
        self.assertEqual(task.status, "pending")
        self.assertEqual(task.priority, "high")

    def test_create_ignores_client_supplied_owner(self):
        response = self.client.post(
            self.list_url, {"title": "Mine", "owner": self.other.id}, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Task.objects.get(id=response.data["id"]).owner, self.user)

    def test_list_returns_only_own_tasks(self):
        self.make_task(title="Mine")
        self.make_task(owner=self.other, title="Theirs")
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual([t["title"] for t in response.data], ["Mine"])

    def test_retrieve_task(self):
        task = self.make_task()
        response = self.client.get(self.detail_url(task))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["title"], "Sample task")

    def test_full_update(self):
        task = self.make_task()
        payload = {"title": "Updated", "priority": "low", "status": "completed"}
        response = self.client.put(self.detail_url(task), payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        task.refresh_from_db()
        self.assertEqual(task.title, "Updated")
        self.assertEqual(task.priority, "low")
        self.assertEqual(task.status, "completed")
        self.assertIsNotNone(task.completed_at)

    def test_partial_update(self):
        task = self.make_task(priority="low")
        response = self.client.patch(
            self.detail_url(task), {"priority": "high"}, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        task.refresh_from_db()
        self.assertEqual(task.priority, "high")
        self.assertEqual(task.title, "Sample task")

    def test_delete_task(self):
        task = self.make_task()
        response = self.client.delete(self.detail_url(task))
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Task.objects.filter(id=task.id).exists())


class TaskCompletionTests(TaskAPITestBase):
    def test_toggle_pending_to_completed_and_back(self):
        task = self.make_task()
        url = reverse("task-toggle", args=[task.id])

        response = self.client.patch(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["status"], "completed")
        self.assertIsNotNone(response.data["completed_at"])

        response = self.client.patch(url)
        self.assertEqual(response.data["status"], "pending")
        task.refresh_from_db()
        self.assertIsNone(task.completed_at)

    def test_in_progress_can_be_set_and_filtered(self):
        response = self.client.post(
            self.list_url,
            {"title": "In progress", "status": "in_progress"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["status"], "in_progress")
        filtered = self.client.get(self.list_url, {"status": "in_progress"})
        self.assertEqual([task["title"] for task in filtered.data], ["In progress"])

    def test_completed_at_is_not_client_writable(self):
        response = self.client.post(
            self.list_url,
            {
                "title": "Server timestamp",
                "status": "completed",
                "completed_at": "2000-01-01T00:00:00Z",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertGreater(response.data["completed_at"], "2000-01-01")

    def test_toggle_other_users_task_returns_404(self):
        task = self.make_task(owner=self.other)
        response = self.client.patch(reverse("task-toggle", args=[task.id]))
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_editing_completed_task_does_not_change_completion_time(self):
        task = self.make_task(status="completed")
        completed_at = task.completed_at
        response = self.client.patch(self.detail_url(task), {"title": "Edited"})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        task.refresh_from_db()
        self.assertEqual(task.completed_at, completed_at)


class TaskSearchFilterTests(TaskAPITestBase):
    def setUp(self):
        super().setUp()
        self.make_task(title="Buy groceries", priority="low")
        self.make_task(title="Finish REPORT", priority="high")
        self.make_task(title="Call dentist", priority="high", status="completed")
        self.make_task(owner=self.other, title="Buy report paper", priority="high")

    def titles(self, **params):
        response = self.client.get(self.list_url, params)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        return sorted(t["title"] for t in response.data)

    def test_search_is_case_insensitive_partial_match(self):
        self.assertEqual(self.titles(search="report"), ["Finish REPORT"])

    def test_search_does_not_leak_other_users_tasks(self):
        self.assertNotIn("Buy report paper", self.titles(search="buy"))

    def test_filter_by_status(self):
        self.assertEqual(self.titles(status="completed"), ["Call dentist"])

    def test_filter_by_priority(self):
        self.assertEqual(
            self.titles(priority="high"), ["Call dentist", "Finish REPORT"]
        )

    def test_combined_filters(self):
        self.assertEqual(
            self.titles(priority="high", status="pending"), ["Finish REPORT"]
        )

    def test_invalid_filter_value_is_ignored(self):
        self.assertEqual(len(self.titles(priority="urgent")), 3)


class TaskValidationTests(TaskAPITestBase):
    def assert_validation_error(self, payload, field):
        response = self.client.post(self.list_url, payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn(field, response.data["errors"])

    def test_title_required(self):
        self.assert_validation_error({"description": "x"}, "title")

    def test_blank_title_rejected(self):
        self.assert_validation_error({"title": "   "}, "title")

    def test_title_max_length(self):
        self.assert_validation_error({"title": "a" * 201}, "title")

    def test_invalid_priority_rejected(self):
        self.assert_validation_error({"title": "x", "priority": "urgent"}, "priority")

    def test_invalid_status_rejected(self):
        self.assert_validation_error({"title": "x", "status": "done"}, "status")

    def test_invalid_due_date_rejected(self):
        self.assert_validation_error({"title": "x", "due_date": "not-a-date"}, "due_date")


class TaskStatsTests(TaskAPITestBase):
    def test_stats_counts_only_own_tasks(self):
        self.make_task()
        self.make_task()
        self.make_task(status="in_progress")
        self.make_task(status="completed")
        self.make_task(owner=self.other, status="completed")
        response = self.client.get(reverse("task-stats"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            response.data,
            {"total": 4, "pending": 2, "in_progress": 1, "completed": 1},
        )

    def test_stats_empty(self):
        response = self.client.get(reverse("task-stats"))
        self.assertEqual(
            response.data,
            {"total": 0, "pending": 0, "in_progress": 0, "completed": 0},
        )


class TaskPermissionTests(TaskAPITestBase):
    def test_unauthenticated_requests_rejected(self):
        self.client.force_authenticate(None)
        for url in (self.list_url, reverse("task-stats")):
            self.assertEqual(
                self.client.get(url).status_code, status.HTTP_401_UNAUTHORIZED
            )
        response = self.client.post(self.list_url, {"title": "x"}, format="json")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_cannot_read_update_or_delete_other_users_task(self):
        task = self.make_task(owner=self.other)
        url = self.detail_url(task)
        self.assertEqual(self.client.get(url).status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(
            self.client.patch(url, {"title": "hacked"}, format="json").status_code,
            status.HTTP_404_NOT_FOUND,
        )
        self.assertEqual(
            self.client.delete(url).status_code, status.HTTP_404_NOT_FOUND
        )
        task.refresh_from_db()
        self.assertEqual(task.title, "Sample task")
