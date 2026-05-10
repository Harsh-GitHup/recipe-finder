const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const recipeContainer = document.getElementById('recipeContainer');
const modalBody = document.getElementById('modalBody');
const recipeModal = new bootstrap.Modal(document.getElementById('recipeModal'));

// 1. Fetch Data from API
async function getRecipes(query) {
    recipeContainer.innerHTML = `
        <div class="text-center w-100 mt-5">
            <div class="spinner-border text-primary" role="status"></div>
            <p class="mt-2">Searching for recipes...</p>
        </div>`;

    try {
        // BUG FIX: Fixed the URL path (v1/1/ instead of 1/1/)
        const response = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`);
        const data = await response.json();
        displayRecipes(data.meals);
    } catch (error) {
        console.error("Fetch Error:", error);
        recipeContainer.innerHTML = `<p class="text-danger text-center w-100">Connection error. Please check your internet.</p>`;
    }
}

// 2. Display Cards
function displayRecipes(meals) {
    recipeContainer.innerHTML = "";
    if (!meals) {
        recipeContainer.innerHTML = `
            <div class="text-center w-100 mt-5">
                <h3>Oops! No recipes found.</h3>
                <p>Try searching for something like "Chicken" or "Cake".</p>
            </div>`;
        return;
    }

    meals.forEach(meal => {
        const card = document.createElement('div');
        card.className = 'col';
        card.innerHTML = `
            <div class="card h-100" onclick="getRecipeDetails('${meal.idMeal}')">
                <img src="${meal.strMealThumb}" class="card-img-top" alt="${meal.strMeal}" loading="lazy">
                <div class="card-body">
                    <p class="recipe-category mb-1">${meal.strCategory}</p>
                    <h5 class="card-title">${meal.strMeal}</h5>
                    <p class="text-muted small">Origin: ${meal.strArea}</p>
                </div>
            </div>
        `;
        recipeContainer.appendChild(card);
    });
}

// 3. Fetch Single Recipe Details for Modal
async function getRecipeDetails(id) {
    try {
        // BUG FIX: Standardized API URL format to v1/1/
        const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
        const data = await res.json();
        const meal = data.meals[0];
        
        // Extract ingredients
        const ingredients = [];
        for (let i = 1; i <= 20; i++) {
            const ingredient = meal[`strIngredient${i}`];
            const measure = meal[`strMeasure${i}`];
            // Added check to ensure ingredient isn't just an empty string
            if (ingredient && ingredient.trim() !== "") {
                ingredients.push(`${ingredient} - ${measure}`);
            }
        }

        modalBody.innerHTML = `
            <div class="modal-header">
                <h5 class="modal-title">${meal.strMeal}</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <div class="row">
                    <div class="col-md-5">
                        <img src="${meal.strMealThumb}" class="img-fluid rounded mb-3" alt="${meal.strMeal}">
                        <h6>Ingredients:</h6>
                        <ul class="ps-3">${ingredients.map(ing => `<li>${ing}</li>`).join('')}</ul>
                    </div>
                    <div class="col-md-7">
                        <h6>Instructions:</h6>
                        <p style="white-space: pre-line;">${meal.strInstructions}</p>
                        ${meal.strYoutube ? `<a href="${meal.strYoutube}" target="_blank" class="btn btn-danger btn-sm">Watch on YouTube</a>` : ''}
                    </div>
                </div>
            </div>
        `;
        recipeModal.show();
    } catch (err) {
        alert("Could not load recipe details.");
    }
}

// Event Listeners
searchBtn.addEventListener('click', () => {
    const query = searchInput.value.trim();
    if (query) getRecipes(query);
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchBtn.click();
});