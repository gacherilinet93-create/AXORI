from django.db import models


class Recipe(models.Model):

    name = models.CharField(max_length=200)

    description = models.TextField()

    ingredients = models.TextField()

    instructions = models.TextField()

    preparation_time = models.PositiveIntegerField(
        help_text="Cooking time in minutes"
    )

    estimated_cost = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    category = models.CharField(max_length=100)

    def __str__(self):
        return self.name