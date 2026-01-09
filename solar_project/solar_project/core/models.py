import uuid
from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    phone = models.CharField(max_length=15, blank=False, null=False)
    profile_image = models.ImageField(upload_to='profiles/', blank=True, null=True)
    maps_api_key = models.CharField(max_length=256, blank=False, null=False)
    is_admin = models.BooleanField(default=False)

    def __str__(self):
        return self.username
    

class Detection(models.Model):
    user = models.ForeignKey(User, on_delete=models.SET_NULL, related_name="detections", null = True)
    address = models.TextField(null=True)
    latitude = models.FloatField()
    longitude = models.FloatField()
    input_image = models.ImageField(upload_to='detection_inputs/')
    detection_data = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Detection by {self.user.username} at {self.created_at} on address {self.address}"
    


