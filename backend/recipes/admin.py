from django.contrib import admin
from .models import Recipe


@admin.register(Recipe)
class RecipeAdmin(admin.ModelAdmin):

    list_display = (
        'name',
        'category',
        'preparation_time',
        'estimated_cost',
    )

    search_fields = (
        'name',
        'ingredients',
        'category',
    )

    list_filter = (
        'category',
    )