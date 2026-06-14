import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from accounts.models import User

# Create superuser
try:
    user = User.objects.create_superuser(
        email='admin@localhost.com',
        password='admin123',
        first_name='Admin',
        last_name='User'
    )
    print(f"Superuser created: {user.email}")
except Exception as e:
    print(f"Error: {e}")
