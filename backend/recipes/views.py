from django.http import JsonResponse
from .models import Recipe


def home(request):
    return JsonResponse({
        "message": "Welcome to AXORI!",
        "description": "Your AI-powered cooking assistant.",
        "status": "success"
    })


def recipe_list(request):
    recipes = Recipe.objects.all()

    data = []

    for recipe in recipes:
        data.append({
            "id": recipe.id,
            "name": recipe.name,
            "description": recipe.description,
            "ingredients": recipe.ingredients,
            "instructions": recipe.instructions,
            "preparation_time": recipe.preparation_time,
            "estimated_cost": recipe.estimated_cost,
            "category": recipe.category,
        })

    return JsonResponse(data, safe=False)


def budget_recipes(request):
    budget = request.GET.get("budget")

    if not budget or not budget.isdigit():
        return JsonResponse(
            {"error": "Enter a valid budget in Kenyan shillings."},
            status=400,
        )

    recipes = Recipe.objects.filter(
        estimated_cost__lte=int(budget)
    )

    data = [
        {
            "id": recipe.id,
            "name": recipe.name,
            "description": recipe.description,
            "estimated_cost": recipe.estimated_cost,
        }
        for recipe in recipes
    ]

    return JsonResponse(data, safe=False)