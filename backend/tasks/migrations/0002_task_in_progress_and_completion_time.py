from django.db import migrations, models


def backfill_completed_at(apps, schema_editor):
    Task = apps.get_model("tasks", "Task")
    Task.objects.filter(status="completed", completed_at__isnull=True).update(
        completed_at=models.F("updated_at")
    )


class Migration(migrations.Migration):

    dependencies = [
        ("tasks", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="task",
            name="completed_at",
            field=models.DateTimeField(blank=True, null=True),
        ),
        migrations.AlterField(
            model_name="task",
            name="status",
            field=models.CharField(
                choices=[
                    ("pending", "Pending"),
                    ("in_progress", "In Progress"),
                    ("completed", "Completed"),
                ],
                default="pending",
                max_length=11,
            ),
        ),
        migrations.RunPython(backfill_completed_at, migrations.RunPython.noop),
    ]
