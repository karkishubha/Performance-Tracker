import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from accounts.models import User

# Admin user
admin_user, created = User.objects.get_or_create(
    email='admin@test.com',
    defaults={
        'first_name': 'Admin',
        'last_name': 'Demo',
        'role': 'admin',
        'is_staff': True,
        'is_superuser': True,
    }
)
admin_user.set_password('Admin@123456')
admin_user.save()
print('✓ Admin user: admin@test.com / Admin@123456')

# Mentor user
mentor_user, created = User.objects.get_or_create(
    email='mentor@test.com',
    defaults={
        'first_name': 'Mentor',
        'last_name': 'Demo',
        'role': 'mentor',
        'is_staff': False,
    }
)
mentor_user.set_password('Mentor@123456')
mentor_user.save()
print('✓ Mentor user: mentor@test.com / Mentor@123456')

# Participant user
participant_user, created = User.objects.get_or_create(
    email='participant@test.com',
    defaults={
        'first_name': 'Participant',
        'last_name': 'Demo',
        'role': 'participant',
        'is_staff': False,
    }
)
participant_user.set_password('Participant@123456')
participant_user.save()
print('✓ Participant user: participant@test.com / Participant@123456')
