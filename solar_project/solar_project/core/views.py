from rest_framework import viewsets, permissions, status, parsers
from rest_framework.response import Response
from .models import User, Detection
from .serializers import UserSerializer, DetectionSerializer
from django.conf import settings
from ultralytics import YOLO
from sahi import AutoDetectionModel
from sahi.predict import get_sliced_prediction
import os

MODEL_PATH = os.path.join(settings.BASE_DIR, 'core', 'ml_models', 'solar_model.pt')

try:
    # We wrap your YOLO model inside SAHI's AutoDetectionModel
    detection_model = AutoDetectionModel.from_pretrained(
        model_type='yolov8',
        model_path=MODEL_PATH,
        confidence_threshold=0.25,
        device="cpu"  # Change to "cuda" if you have an NVIDIA GPU setup
    )
    print("SAHI Model Loaded Successfully")
except Exception as e:
    print(f"Warning: Could not load SAHI Model. Error: {e}")
    detection_model = None

class UserViewSet(viewsets.ModelViewSet):
    serializer_class = UserSerializer

    def get_queryset(self):
        # if self.request.user.is_staff:
        #     return User.objects.all()
        return User.objects.filter(id=self.request.user.id)
    
    def get_permissions(self):
        if self.action == 'create':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]
    
class DetectionViewSet(viewsets.ModelViewSet):
    serializer_class = DetectionSerializer
    permission_classes = [permissions.IsAuthenticated]

    parser_classes = [parsers.MultiPartParser, parsers.FormParser]

    def get_queryset(self):
        return Detection.objects.filter(user=self.request.user).order_by('-created_at')
    
    def perform_create(self, serializer):
        instance = serializer.save(user=self.request.user)

        if detection_model and instance.input_image:
            try:
                image_path = instance.input_image.path

                result = get_sliced_prediction(
                    image_path,
                    detection_model,
                    slice_height=400,  # Standard YOLO size, adjust if your panels are tiny
                    slice_width=400,
                    overlap_height_ratio=0.2,
                    overlap_width_ratio=0.2
                )

                detections_list = []
                class_counts = {} # To store the counts of your 2 classes

                for object_prediction in result.object_prediction_list:
                    # SAHI returns a slightly different object structure than Ultralytics
                    bbox = object_prediction.bbox
                    category = object_prediction.category.name
                    score = object_prediction.score.value
                    
                    # Store Detection
                    detections_list.append({
                        "box": [bbox.minx, bbox.miny, bbox.maxx, bbox.maxy], # [x1, y1, x2, y2]
                        "conf": round(score, 4),
                        "label": category
                    })

                    # Count Classes
                    if category in class_counts:
                        class_counts[category] += 1
                    else:
                        class_counts[category] = 1

                final_output = {
                    "detections": detections_list,
                    "summary": class_counts,  # e.g., {"solar_roof": 10, "plain_roof": 5}
                }

                instance.detection_data = final_output
                instance.save()
                
            except Exception as e:
                print(f"Error during SAHI inference: {e}")

    
    
