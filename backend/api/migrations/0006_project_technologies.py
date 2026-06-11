from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0005_project_project_type_project_source'),
    ]

    operations = [
        migrations.AddField(
            model_name='project',
            name='technologies',
            field=models.CharField(blank=True, help_text='Comma separated technologies used', max_length=500),
        ),
    ]
