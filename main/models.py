from django.db import models
from django.contrib.auth.models import User

# Create your models here.

class SizeCategory(models.TextChoices):
    SMALL = 'SMALL', 'Small'
    MEDIUM = 'MEDIUM', 'Medium'
    LARGE = 'LARGE', 'Large'

class TagName(models.TextChoices):
    # Engineering
    GEAR = 'GEAR', 'Gear'
    BRACKET = 'BRACKET', 'Bracket'
    ENCLOSURE = 'ENCLOSURE', 'Enclosure'
    MOUNT = 'MOUNT', 'Mount'
    BEARING = 'BEARING', 'Bearing'
    CONNECTOR = 'CONNECTOR', 'Connector'
    JIG = 'JIG', 'Jig'
    PROTOTYPE = 'PROTOTYPE', 'Prototype'
    STRUCTURAL = 'STRUCTURAL', 'Structural'
    HINGE = 'HINGE', 'Hinge'

    # Robotics
    ROBOT = 'ROBOT', 'Robot'
    ROBOT_ARM = 'ROBOT_ARM', 'Robot Arm'
    CHASSIS = 'CHASSIS', 'Chassis'
    WHEEL = 'WHEEL', 'Wheel'
    SERVO_MOUNT = 'SERVO_MOUNT', 'Servo Mount'
    SENSOR_HOUSING = 'SENSOR_HOUSING', 'Sensor Housing'
    GRIPPER = 'GRIPPER', 'Gripper'
    DRONE_PART = 'DRONE_PART', 'Drone Part'

    # Convenience / household prints
    HOLDER = 'HOLDER', 'Holder'
    HOOK = 'HOOK', 'Hook'
    ORGANIZER = 'ORGANIZER', 'Organizer'
    STAND = 'STAND', 'Stand'
    CABLE_CLIP = 'CABLE_CLIP', 'Cable Clip'
    PHONE_CASE = 'PHONE_CASE', 'Phone Case'
    CONTAINER = 'CONTAINER', 'Container'
    TOOL = 'TOOL', 'Tool'

    # Nature
    ANIMAL = 'ANIMAL', 'Animal'
    PLANT = 'PLANT', 'Plant'
    TREE = 'TREE', 'Tree'
    FLOWER = 'FLOWER', 'Flower'
    INSECT = 'INSECT', 'Insect'
    TERRAIN = 'TERRAIN', 'Terrain'

    # Miscellaneous
    DECORATIVE = 'DECORATIVE', 'Decorative'
    TOY = 'TOY', 'Toy'
    GAME_PIECE = 'GAME_PIECE', 'Game Piece'
    ART = 'ART', 'Art'
    PUZZLE = 'PUZZLE', 'Puzzle'
    MINIATURE = 'MINIATURE', 'Miniature'
    EXPERIMENTAL = 'EXPERIMENTAL', 'Experimental'

class Tag(models.Model):
    name = models.CharField(
        max_length=20,
        choices=TagName.choices,
        unique=True,
    )

    def __str__(self):
        return self.get_name_display()

class Model3D(models.Model):
    name = models.CharField(max_length=50)
    description = models.TextField(max_length=500)
    file = models.FileField(upload_to='models/')
    tags = models.ManyToManyField(Tag, blank=True)
    uploaded_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    is_advertising = models.BooleanField(default=False)
    size_category = models.CharField(
        max_length=6,
        choices=SizeCategory.choices,
    )
    file_size = models.PositiveIntegerField(help_text="File size in bytes")
    filament_quantity = models.FloatField(help_text="Filament quantity in grams")
    footprint_size = models.FloatField(help_text="Footprint size in square centimeters")

    def calculate_size_category(self):
        return "SMALL"

    def calculate_file_size(self):
        return 0

    def calculate_dimensions(self): # computes both volume and footprint
        return 0, 0

    def save(self, *args, **kwargs):
        self.file_size = self.calculate_file_size()
        self.filament_quantity, self.footprint_size = self.calculate_dimensions()
        #self.size_category = self.calculate_size_category()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name} ({self.id or 'unsaved'})"