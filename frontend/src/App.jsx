import { useEffect, useState } from "react";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const sampleRecipes = [
  {
    id: 1,
    name: "Beef Pilau",
    description:
      "Kenyan Beef Pilau cooked with tender beef, rice, onions, garlic, ginger and aromatic spices.",
    estimated_cost: "370.00",
    cooking_time: 60,
    category: "Lunch",
    ingredients: [
      "2 cups rice",
      "500g beef",
      "2 onions",
      "3 cloves garlic",
      "1 tablespoon ginger",
      "2 tablespoons oil",
      "2 tablespoons pilau masala",
      "4 cups water or stock",
      "Salt to taste",
    ],
    instructions: [
      "Wash the rice and set aside.",
      "Boil the beef until tender.",
      "Heat oil in a cooking pot and fry the onions until golden brown.",
      "Add garlic, ginger and pilau masala.",
      "Add the beef and stir well.",
      "Add rice and stir to combine.",
      "Add water or stock and salt.",
      "Cover and cook until the rice is tender and the water has dried.",
      "Serve hot.",
    ],
  },
  {
    id: 2,
    name: "Vegetable Rice",
    description: "Simple and affordable rice cooked with fresh vegetables.",
    estimated_cost: "180.00",
    cooking_time: 30,
    category: "Lunch",
    ingredients: [
      "2 cups rice",
      "1 carrot",
      "1 onion",
      "1 tomato",
      "Cooking oil",
      "Salt",
      "Water",
    ],
    instructions: [
      "Wash the rice.",
      "Chop the vegetables.",
      "Fry onions in oil.",
      "Add tomatoes and carrots.",
      "Add rice and water.",
      "Cook until the rice is ready.",
      "Serve warm.",
    ],
  },
  {
    id: 3,
    name: "Chapati",
    description: "Soft homemade Kenyan chapati.",
    estimated_cost: "150.00",
    cooking_time: 45,
    category: "Breakfast",
    ingredients: [
      "2 cups wheat flour",
      "1 cup warm water",
      "2 tablespoons oil",
      "Salt",
    ],
    instructions: [
      "Mix flour and salt.",
      "Add water gradually.",
      "Knead until smooth.",
      "Rest the dough.",
      "Divide into balls and roll.",
      "Cook on a hot pan using oil.",
      "Serve.",
    ],
  },
  {
    id: 4,
    name: "Eggs and Toast",
    description: "A quick breakfast made with eggs and bread.",
    estimated_cost: "120.00",
    cooking_time: 15,
    category: "Breakfast",
    ingredients: [
      "2 eggs",
      "2 slices bread",
      "1 tablespoon cooking oil",
      "Salt",
    ],
    instructions: [
      "Heat oil in a pan.",
      "Beat the eggs with salt.",
      "Fry the eggs.",
      "Toast the bread.",
      "Serve together.",
    ],
  },
];

function App() {
  const [page, setPage] = useState("Home");
  const [recipes, setRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [favourites, setFavourites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("axoriFavourites")) || [];
    } catch {
      return [];
    }
  });

  const [budget, setBudget] = useState("");
  const [budgetRecipes, setBudgetRecipes] = useState([]);
  const [budgetLoading, setBudgetLoading] = useState(false);
  const [budgetError, setBudgetError] = useState("");

  const [ingredientsInput, setIngredientsInput] = useState("");
  const [ingredientResults, setIngredientResults] = useState([]);

  const [servings, setServings] = useState(2);

  useEffect(() => {
    async function loadRecipes() {
      try {
        const response = await fetch(`${API_URL}/api/recipes/`);

        if (!response.ok) {
          throw new Error("Could not load recipes");
        }

        const data = await response.json();
        const loaded = Array.isArray(data)
          ? data
          : data.results || [];

        setRecipes(loaded.length ? loaded : sampleRecipes);
      } catch (error) {
        console.error("Recipe loading:", error);
        setRecipes(sampleRecipes);
      }
    }

    loadRecipes();
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "axoriFavourites",
      JSON.stringify(favourites)
    );
  }, [favourites]);

  const allRecipes = recipes.length ? recipes : sampleRecipes;

  const filteredRecipes = allRecipes.filter((recipe) => {
    const matchesSearch =
      recipe.name?.toLowerCase().includes(search.toLowerCase()) ||
      recipe.description?.toLowerCase().includes(search.toLowerCase()) ||
      (recipe.ingredients || []).some((ingredient) =>
        String(ingredient).toLowerCase().includes(search.toLowerCase())
      );

    const matchesCategory =
      category === "All" ||
      recipe.category?.toLowerCase() === category.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  const toggleFavourite = (recipe) => {
    setFavourites((previous) =>
      previous.some((item) => item.id === recipe.id)
        ? previous.filter((item) => item.id !== recipe.id)
        : [...previous, recipe]
    );
  };

  const findAffordableRecipes = async () => {
    const amount = Number(budget);

    if (!budget || !Number.isFinite(amount) || amount <= 0) {
      setBudgetError("Please enter a valid budget.");
      setBudgetRecipes([]);
      return;
    }

    setBudgetLoading(true);
    setBudgetError("");
    setBudgetRecipes([]);

    try {
      const response = await fetch(
        `${API_URL}/api/budget/?budget=${encodeURIComponent(amount)}`
      );

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Unexpected response from the server.");
      }

      setBudgetRecipes(data);
    } catch (error) {
      console.error("Budget Planner error:", error);
      setBudgetError(
        "Failed to fetch recipes. Please make sure the Django backend is running."
      );
    } finally {
      setBudgetLoading(false);
    }
  };

  const findRecipesByIngredients = () => {
    const wanted = ingredientsInput
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);

    if (!wanted.length) {
      setIngredientResults([]);
      return;
    }

    const results = allRecipes.filter((recipe) => {
      const available = (recipe.ingredients || [])
        .map((item) => String(item).toLowerCase());

      return wanted.some((ingredient) =>
        available.some((item) => item.includes(ingredient))
      );
    });

    setIngredientResults(results);
  };

  const openRecipe = (recipe) => {
    setSelectedRecipe(recipe);
    setServings(2);
    setPage("Details");
  };

  const getCost = (recipe) =>
    Number(recipe.estimated_cost || recipe.cost || 0);

  const renderRecipeCard = (recipe) => (
    <article className="recipe-card" key={recipe.id}>
      <div className="recipe-card-content">
        <span className="recipe-category">
          {recipe.category || "Recipe"}
        </span>

        <h3>{recipe.name}</h3>

        <p>{recipe.description}</p>

        <p>
          <strong>Estimated cost:</strong> KSh{" "}
          {getCost(recipe).toLocaleString("en-KE")}
        </p>

        <p>
          <strong>Cooking time:</strong>{" "}
          {recipe.cooking_time || recipe.preparation_time || "N/A"} minutes
        </p>

        <div className="recipe-actions">
          <button onClick={() => openRecipe(recipe)}>
            View Recipe
          </button>

          <button
            className="favourite-button"
            onClick={() => toggleFavourite(recipe)}
          >
            {favourites.some((item) => item.id === recipe.id)
              ? "♥ Saved"
              : "♡ Favourite"}
          </button>
        </div>
      </div>
    </article>
  );

  return (
    <div className="app">
      <header className="navbar">
        <div
          className="logo"
          onClick={() => {
            setPage("Home");
            setSelectedRecipe(null);
          }}
        >
          AXORI<span>.</span>
          <small>Discover. Cook. Save.</small>
        </div>

        <nav>
          {["Home", "Find Recipes", "Budget Planner", "Ingredient Finder", "Favourites"].map(
            (item) => (
              <button
                key={item}
                className={page === item ? "active-link" : ""}
                onClick={() => {
                  setPage(item);
                  setSelectedRecipe(null);
                }}
              >
                {item}
              </button>
            )
          )}
        </nav>
      </header>

      <main>
        {page === "Home" && (
          <>
            <section className="hero">
              <div className="hero-content">
                <span className="hero-label">WELCOME TO AXORI</span>

                <h1>Discover What You Can Cook</h1>

                <p>
                  Have ingredients but don't know what to cook?
                  Let AXORI help you discover delicious meals.
                </p>

                <button onClick={() => setPage("Find Recipes")}>
                  Explore Recipes
                </button>
              </div>
            </section>

            <section className="section">
              <h2>Explore AXORI</h2>
              <p>Discover meals, save money and enjoy cooking.</p>

              <div className="feature-grid">
                <div className="feature-card">
                  <h3>Find Recipes</h3>
                  <p>Discover meals for every occasion.</p>
                  <button onClick={() => setPage("Find Recipes")}>
                    Explore
                  </button>
                </div>

                <div className="feature-card">
                  <h3>Budget Planner</h3>
                  <p>Find meals within your budget.</p>
                  <button onClick={() => setPage("Budget Planner")}>
                    Plan Budget
                  </button>
                </div>

                <div className="feature-card">
                  <h3>Ingredient Finder</h3>
                  <p>Discover meals using ingredients you have.</p>
                  <button onClick={() => setPage("Ingredient Finder")}>
                    Find Meals
                  </button>
                </div>
              </div>
            </section>
          </>
        )}

        {page === "Find Recipes" && (
          <section className="section">
            <h1>Find Your Next Meal</h1>
            <p>Discover something delicious to cook today.</p>

            <input
              type="text"
              placeholder="Search recipes or ingredients..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <div className="category-buttons">
              {["All", "Breakfast", "Lunch", "Dinner", "Snacks"].map(
                (item) => (
                  <button
                    key={item}
                    className={category === item ? "selected" : ""}
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </button>
                )
              )}
            </div>

            <div className="recipe-grid">
              {filteredRecipes.length ? (
                filteredRecipes.map(renderRecipeCard)
              ) : (
                <p>No recipes found. Try another search.</p>
              )}
            </div>
          </section>
        )}

        {page === "Budget Planner" && (
          <section className="section budget-section">
            <h1>Budget Planner</h1>

            <p>
              Enter how much money you have and discover meals
              you can prepare within your budget.
            </p>

            <div className="budget-form">
              <label htmlFor="budget">Your budget (KSh)</label>

              <input
                id="budget"
                type="number"
                min="1"
                placeholder="e.g. 370"
                value={budget}
                onChange={(event) => {
                  setBudget(event.target.value);
                  setBudgetError("");
                }}
              />

              <button
                onClick={findAffordableRecipes}
                disabled={budgetLoading}
              >
                {budgetLoading ? "Searching..." : "Find Affordable Recipes"}
              </button>
            </div>

            {budgetError && (
              <p className="error-message" role="alert">
                {budgetError}
              </p>
            )}

            {!budgetLoading && budgetRecipes.length > 0 && (
              <>
                <h2>Meals Within Your Budget</h2>

                <div className="recipe-grid">
                  {budgetRecipes.map((recipe) => (
                    <article className="recipe-card" key={recipe.id}>
                      <div className="recipe-card-content">
                        <h3>{recipe.name}</h3>

                        <p>{recipe.description}</p>

                        <p>
                          <strong>Estimated cost:</strong> KSh{" "}
                          {Number(recipe.estimated_cost || 0).toLocaleString(
                            "en-KE"
                          )}
                        </p>

                        <button
                          onClick={() => openRecipe(recipe)}
                        >
                          View Recipe
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}

            {!budgetLoading &&
              !budgetError &&
              budget !== "" &&
              budgetRecipes.length === 0 && (
                <p>No affordable recipes found for this budget.</p>
              )}
          </section>
        )}

        {page === "Ingredient Finder" && (
          <section className="section">
            <h1>Ingredient Finder</h1>

            <p>
              Enter the ingredients you have, separated by commas.
            </p>

            <div className="budget-form">
              <input
                type="text"
                placeholder="e.g. potatoes, onions, tomatoes"
                value={ingredientsInput}
                onChange={(event) =>
                  setIngredientsInput(event.target.value)
                }
              />

              <button onClick={findRecipesByIngredients}>
                Find Recipes
              </button>
            </div>

            <div className="recipe-grid">
              {ingredientResults.map(renderRecipeCard)}
            </div>

            {ingredientsInput && ingredientResults.length === 0 && (
              <p>No matching recipes found. Try different ingredients.</p>
            )}
          </section>
        )}

        {page === "Favourites" && (
          <section className="section">
            <h1>My Favourite Recipes</h1>

            <div className="recipe-grid">
              {favourites.length ? (
                favourites.map(renderRecipeCard)
              ) : (
                <p>You haven't saved any favourite recipes yet.</p>
              )}
            </div>
          </section>
        )}

        {page === "Details" && selectedRecipe && (
          <section className="section recipe-details">
            <button onClick={() => setPage("Find Recipes")}>
              ← Back to Recipes
            </button>

            <h1>{selectedRecipe.name}</h1>

            <p>{selectedRecipe.description}</p>

            <p>
              <strong>Estimated cost:</strong> KSh{" "}
              {getCost(selectedRecipe).toLocaleString("en-KE")}
            </p>

            <p>
              <strong>Cooking time:</strong>{" "}
              {selectedRecipe.cooking_time ||
                selectedRecipe.preparation_time ||
                "N/A"}{" "}
              minutes
            </p>

            <div className="servings-control">
              <h3>Adjust Servings</h3>

              <button
                onClick={() => setServings((value) => Math.max(1, value - 1))}
              >
                −
              </button>

              <strong>{servings}</strong>

              <button
                onClick={() => setServings((value) => value + 1)}
              >
                +
              </button>
            </div>

            <h2>Ingredients</h2>

            <ul>
              {(selectedRecipe.ingredients || []).map(
                (ingredient, index) => (
                  <li key={index}>{ingredient}</li>
                )
              )}
            </ul>

            <h2>Cooking Instructions</h2>

            <ol>
  {(selectedRecipe.instructions || selectedRecipe.steps || []).map(
    (step, index) => (
      <li key={index}>
        {typeof step === "string"
          ? String(step).replace(/^[0-9]+[.)]\s*/, "")
          : step.description || step.instruction || ""}
      </li>
    )
  )}
</ol>

            <button onClick={() => toggleFavourite(selectedRecipe)}>
              {favourites.some(
                (item) => item.id === selectedRecipe.id
              )
                ? "♥ Remove from Favourites"
                : "♡ Add to Favourites"}
            </button>
          </section>
        )}
      </main>

      <footer className="footer">
        <h2>AXORI.</h2>
        <p>Discover. Cook. Save.</p>
        <p>Making cooking easier and more affordable.</p>
        <p>© 2026 AXORI. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
