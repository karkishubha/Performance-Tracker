from django.core.management.base import BaseCommand
from accounts.models import User


class Command(BaseCommand):
    help = 'Create demo users for testing'

    def handle(self, *args, **options):
        # Admin user
        User.objects.get_or_create(
            email='admin@test.com',
            defaults={
                'first_name': 'Admin',
                'last_name': 'Demo',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True,
            }
        )
        admin = User.objects.get(email='admin@test.com')
        admin.set_password('Admin@123456')
        admin.save()
        self.stdout.write(f'✓ Admin user created: admin@test.com / Admin@123456')

        # Mentor user
        User.objects.get_or_create(
            email='mentor@test.com',
            defaults={
                'first_name': 'Mentor',
                'last_name': 'Demo',
                'role': 'mentor',
                'is_staff': False,
            }
        )
        mentor = User.objects.get(email='mentor@test.com')
        mentor.set_password('Mentor@123456')
        mentor.save()
        self.stdout.write(f'✓ Mentor user created: mentor@test.com / Mentor@123456')

        # Participant user
        User.objects.get_or_create(
            email='participant@test.com',
            defaults={
                'first_name': 'Participant',
                'last_name': 'Demo',
                'role': 'participant',
                'is_staff': False,
            }
        )
        participant = User.objects.get(email='participant@test.com')
        participant.set_password('Participant@123456')
        participant.save()
        self.stdout.write(f'✓ Participant user created: participant@test.com / Participant@123456')
