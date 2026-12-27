const Favorites_key = "favoriteRecipes";

function getFavorites() {
  const text = localStorage.getItem(Favorites_key);
  if (!text) {
    return [];
  }
  return JSON.parse(text);
}

function saveFavorites(list) {
  localStorage.setItem(Favorites_key, JSON.stringify(list));
}

function getRecipeFromGrid(card) {
  const titleEl = card.querySelector(".grid_title");
  const catEl = card.querySelector(".grid_category");
  const timeEl = card.querySelector(".grid_time");
  const calEl = card.querySelector(".grid_calories, .grid_cal");
  const diffEl = card.querySelector(".grid_difficulty, .grid_diff");
  const imgEl = card.querySelector("img");

  const title = titleEl ? titleEl.textContent.trim() : "";
  const category = catEl ? catEl.textContent.trim() : "";
  const time = timeEl ? parseNumber(timeEl.textContent) : 0;
  const image = imgEl ? imgEl.getAttribute("src") : "";
  const calories = calEl ? calEl.textContent.trim() : "";
  const difficulty = diffEl ? diffEl.textContent.trim() : "";

  return {
    title: title,
    category: category,
    time: time,
    image: image,
    calories: calories,
    difficulty: difficulty
  };
}

function parseNumber(text) {
  let digits = "";
  const str = String(text);

  for (let i = 0; i < str.length; i++) {
    const symbol = str[i];
    if (symbol >= "0" && symbol <= "9") {
      digits = digits + symbol;
    }
  }

  if (digits === "") return 0;
  return Number(digits);
}

function toggleFavorite(card, button) {
  const recipe = getRecipeFromGrid(card);
  if (!recipe.title) return;

  const favorites = getFavorites();

  let index = -1;
  for (let i = 0; i < favorites.length; i++) {
    if (favorites[i].title.toLowerCase() === recipe.title.toLowerCase()) {
      index = i;
      break;
    }
  }

  if (index === -1) {
    favorites.unshift(recipe);
    button.textContent = "♥";
    button.classList.add("is-fav");
  } else {
    favorites.splice(index, 1);
    button.textContent = "♡";
    button.classList.remove("is-fav");
  }

  saveFavorites(favorites);
}

function makeHeartColor() {
  const favorites = getFavorites();
  const cards = document.querySelectorAll(".grid");

  cards.forEach(function (card) {
    const button = card.querySelector(".card_heart");
    const titleEl = card.querySelector(".grid_title");
    if (!button || !titleEl) return;

    const title = titleEl.textContent.trim();

    let index = -1;
    for (let i = 0; i < favorites.length; i++) {
      if (favorites[i].title.toLowerCase() === title.toLowerCase()) {
        index = i;
        break;
      }
    }

    if (index !== -1) {
      button.textContent = "♥";
      button.classList.add("is-fav");
    } else {
      button.textContent = "♡";
      button.classList.remove("is-fav");
    }
  });
}

function initCatalogHearts() {
  const gridi = document.querySelector(".gridi") || document;
  gridi.addEventListener("click", function (event) {
    const button = event.target.closest(".card_heart");
    if (!button) return;

    const card = button.closest(".grid");
    if (!card) return;

    toggleFavorite(card, button);
  });

  makeHeartColor();

}

function showFavorites() {
  const favGrid = document.getElementById("favGrid");
  if (!favGrid) return;

  const favorites = getFavorites();
  const countElement = document.querySelector(".fav-count");

  if (countElement) {
    countElement.textContent = favorites.length + " рецептов";
  }

  favGrid.innerHTML = "";

  if (favorites.length === 0) {
    favGrid.innerHTML =
      '<div class="fav-empty">Пока в избранном пусто. Нажмите ♡ на карточке рецепта, чтобы добавить его сюда.</div>';
    return;
  }

  favorites.forEach(function (recipe) {
    const card = document.createElement("article");
    card.className = "fav-card";

    const timeText = recipe.time ? recipe.time : "—";

    card.innerHTML =
      '<div class="fav-card_img">' +
      '<img src="' + recipe.image + '" alt="' + recipe.title + '">' +
      '<button class="fav-heart" type="button">♥</button>' +
      '</div>' +
      '<div class="fav-card_body">' +
      '<div class="fav-card_cat">' + recipe.category + '</div>' +
      '<h3 class="fav-card_title">' + recipe.title + '</h3>' +
      '<div class="fav-card_time">⏱ ' + timeText + ' мин</div>' +
      '</div>';

    const heartButton = card.querySelector(".fav-heart");
    heartButton.addEventListener("click", function () {
      removeFavorite(recipe.title);
      showFavorites();
      makeHeartColor();
    });

    favGrid.appendChild(card);
  });
}

function removeFavorite(title) {
  const oldFavorites = getFavorites()
  const newFavorites = [];
  for (let i = 0; i < oldFavorites.length; i++) {
    const sameTitle = oldFavorites[i].title.toLowerCase() === title.toLowerCase();
    if (sameTitle === false) {
      newFavorites.push(oldFavorites[i]);
    }
  }
  saveFavorites(newFavorites);

}

document.addEventListener("DOMContentLoaded", function () {
  if (gridi !== null) {
    initCatalogHearts();
  }
  showFavorites();
});

const STORAGE_KEY = 'userRecipes';
const DELETED_KEY = 'deletedRecipes';

function getSavedRecipes() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (data === null) return [];
  return JSON.parse(data);
}

function saveRecipes(recipes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
}

function getDeletedRecipes() {
  const data = localStorage.getItem(DELETED_KEY);
  if (data === null) return [];
  return JSON.parse(data);
}

function saveDeletedRecipes(list) {
  localStorage.setItem(DELETED_KEY, JSON.stringify(list));
}

const gridi = document.querySelector(".gridi");

if (gridi !== null) {
  const sidebar = document.querySelector(".sidebar");
  const cards = document.querySelectorAll(".gridi .grid");
  const pagination = document.querySelector(".pagination");
  const searchInput = document.querySelector(".search-two input");
  const resetButton = sidebar ? sidebar.querySelector(".btn") : null;

  const RECIPES_PER_PAGE = 9;
  let currentPage = 1;
  let filteredRecipes = [];

  const baseRecipes = [
    { img: "курица.jpg", cat: "Основные блюда", title: "Курица с лимоном и розмарином", time: "55 мин", cal: "250кк", diff: "Сложная" },
    { img: "за 20 минут галвная.jpg", cat: "Ужин", title: "Паста с грибами и тимьяном", time: "20 мин", cal: "320кк", diff: "Простая" },
    { img: "Салат с нутом и огурцом.jpg", cat: "Салаты", title: "Салат с нутом и огурцом", time: "15 мин", cal: "180кк", diff: "Простая" },
    { img: "шакшука с томатами.png", cat: "Завтрак", title: "Шакушка с томатами", time: "25 мин", cal: "210кк", diff: "Простая" },
    { img: "тыквенный суп.jpg", cat: "Супы", title: "Тыквенный крем-суп", time: "40 мин", cal: "150кк", diff: "Средняя" },
    { img: "детям главная.jpg", cat: "Завтрак", title: "Сырники со сметаной", time: "30 мин", cal: "290кк", diff: "Средняя" },
    { img: "тост с авокадо и яйцом.webp", cat: "Завтраки", title: "Тост с авокадо и яйцом", time: "15 мин", cal: "240кк", diff: "Простая" },
    { img: "лосось с запеченными овощами.webp", cat: "Основные блюда", title: "Лосось с запечёнными овощами", time: "35 мин", cal: "350кк", diff: "Средняя" },
    { img: "запеценная цветная капуста.jpeg", cat: "Закуски", title: "Запечённая цветная капуста", time: "35 мин", cal: "160кк", diff: "Простая" },

    { img: "за 20 минут галвная.jpg", cat: "Основные блюда", title: "Паста карбонара", time: "25 мин", cal: "420кк", diff: "Средняя" },
    { img: "тыквенный суп.jpg", cat: "Супы", title: "Суп-пюре из чечевицы", time: "35 мин", cal: "190кк", diff: "Простая" },
    { img: "тост с авокадо и яйцом.webp", cat: "Завтраки", title: "Тост с творожным сыром", time: "10 мин", cal: "200кк", diff: "Простая" },
    { img: "курица.jpg", cat: "Основные блюда", title: "Курица терияки с рисом", time: "45 мин", cal: "380кк", diff: "Средняя" },
    { img: "Салат с нутом и огурцом.jpg", cat: "Салаты", title: "Греческий салат", time: "15 мин", cal: "170кк", diff: "Простая" },
    { img: "детям главная.jpg", cat: "Завтрак", title: "Оладьи на кефире", time: "30 мин", cal: "310кк", diff: "Простая" },
    { img: "лосось с запеченными овощами.webp", cat: "Ужин", title: "Стейк из лосося на гриле", time: "30 мин", cal: "340кк", diff: "Средняя" },
    { img: "шакшука с томатами.png", cat: "Завтрак", title: "Яичница с томатами", time: "15 мин", cal: "190кк", diff: "Простая" },
    { img: "запеценная цветная капуста.jpeg", cat: "Закуски", title: "Овощи, запечённые в духовке", time: "40 мин", cal: "140кк", diff: "Простая" },

    { img: "шакшука с томатами.png", cat: "Завтрак", title: "Омлет с овощами", time: "15 мин", cal: "200кк", diff: "Простая" },
    { img: "курица.jpg", cat: "Основные блюда", title: "Куриные котлеты на пару", time: "40 мин", cal: "260кк", diff: "Средняя" },
    { img: "тыквенный суп.jpg", cat: "Супы", title: "Куриный бульон с лапшой", time: "50 мин", cal: "220кк", diff: "Простая" },
    { img: "за 20 минут галвная.jpg", cat: "Ужин", title: "Паста с томатами и базиликом", time: "20 мин", cal: "310кк", diff: "Простая" },
    { img: "Салат с нутом и огурцом.jpg", cat: "Салаты", title: "Салат Цезарь с курицей", time: "25 мин", cal: "280кк", diff: "Средняя" },
    { img: "тост с авокадо и яйцом.webp", cat: "Завтраки", title: "Бутерброд с авокадо", time: "10 мин", cal: "210кк", diff: "Простая" },
    { img: "лосось с запеченными овощами.webp", cat: "Основные блюда", title: "Рыба, запечённая с лимоном", time: "45 мин", cal: "300кк", diff: "Средняя" },
    { img: "детям главная.jpg", cat: "Десерты", title: "Сырники с изюмом", time: "30 мин", cal: "320кк", diff: "Средняя" },
    { img: "запеценная цветная капуста.jpeg", cat: "Закуски", title: "Цветная капуста в кляре", time: "35 мин", cal: "230кк", diff: "Средняя" },

    { img: "курица.jpg", cat: "Основные блюда", title: "Курица в сливочном соусе", time: "50 мин", cal: "390кк", diff: "Средняя" },
    { img: "тыквенный суп.jpg", cat: "Супы", title: "Грибной крем-суп", time: "40 мин", cal: "180кк", diff: "Простая" },
    { img: "тост с авокадо и яйцом.webp", cat: "Завтраки", title: "Тост с яйцом пашот", time: "20 мин", cal: "250кк", diff: "Средняя" },
    { img: "за 20 минут галвная.jpg", cat: "Ужин", title: "Паста с морепродуктами", time: "30 мин", cal: "360кк", diff: "Средняя" },
    { img: "Салат с нутом и огурцом.jpg", cat: "Салаты", title: "Салат с тунцом и фасолью", time: "15 мин", cal: "220кк", diff: "Простая" },
    { img: "шакшука с томатами.png", cat: "Завтрак", title: "Шакшука с болгарским перцем", time: "25 мин", cal: "205кк", diff: "Простая" },
    { img: "лосось с запеченными овощами.webp", cat: "Основные блюда", title: "Лосось с картофелем", time: "45 мин", cal: "380кк", diff: "Средняя" },
    { img: "запеценная цветная капуста.jpeg", cat: "Закуски", title: "Закуска из баклажанов", time: "35 мин", cal: "170кк", diff: "Простая" },
    { img: "детям главная.jpg", cat: "Выпечка", title: "Панкейки на молоке", time: "25 мин", cal: "340кк", diff: "Простая" },

    { img: "за 20 минут галвная.jpg", cat: "Ужин", title: "Паста с курицей и грибами", time: "25 мин", cal: "370кк", diff: "Средняя" },
    { img: "шакшука с томатами.png", cat: "Завтрак", title: "Завтрак с томатами и зеленью", time: "20 мин", cal: "180кк", diff: "Простая" },
    { img: "курица.jpg", cat: "Основные блюда", title: "Курица с овощами в духовке", time: "60 мин", cal: "310кк", diff: "Средняя" },
    { img: "тыквенный суп.jpg", cat: "Супы", title: "Тыквенный суп с имбирём", time: "40 мин", cal: "160кк", diff: "Простая" },
    { img: "тост с авокадо и яйцом.webp", cat: "Завтраки", title: "Авокадо-тост с семенами", time: "10 мин", cal: "230кк", diff: "Простая" },
    { img: "Салат с нутом и огурцом.jpg", cat: "Салаты", title: "Овощной салат с зеленью", time: "15 мин", cal: "120кк", diff: "Простая" },
    { img: "лосось с запеченными овощами.webp", cat: "Основные блюда", title: "Лосось под овощной шапкой", time: "40 мин", cal: "330кк", diff: "Сложная" },
    { img: "запеценная цветная капуста.jpeg", cat: "Закуски", title: "Капуста с сыром в духовке", time: "35 мин", cal: "240кк", diff: "Средняя" },
    { img: "детям главная.jpg", cat: "Завтрак", title: "Творожная запеканка", time: "45 мин", cal: "270кк", diff: "Средняя" }
  ];

  function getAllRecipes() {
    const saved = getSavedRecipes();
    const deleted = getDeletedRecipes();
    const all = [];
    for (let i = 0; i < saved.length; i++) {
      all.push(saved[i]);
    }
    for (let i = 0; i < baseRecipes.length; i++) {
      if (deleted.indexOf(baseRecipes[i].title) === -1) {
        all.push(baseRecipes[i]);
      }
    }
    return all;
  }

  function getSelectedCategories() {
    const result = [];
    if (!sidebar) return result;;

    const labels = sidebar.querySelectorAll("label");
    labels.forEach(function (label) {
      if (label.closest(".filter-section")) return;

      const checkbox = label.querySelector(".checkbox");
      if (checkbox && checkbox.checked) {
        result.push(label.innerText.trim().toLowerCase());
      }
    });

    return result;
  }

  function getSelectedFromSection(sectionTitle) {
    const result = [];
    if (!sidebar) return result;

    const sections = sidebar.querySelectorAll(".filter-section");
    sections.forEach(function (section) {
      const heading = section.querySelector(".filter-title");
      if (!heading) return;

      if (heading.innerText.trim().toLowerCase().indexOf(sectionTitle) !== -1) {
        const labels = section.querySelectorAll("label");
        labels.forEach(function (label) {
          const checkbox = label.querySelector(".checkbox");
          if (checkbox && checkbox.checked) {
            result.push(label.innerText.trim().toLowerCase());
          }
        });
      }
    });

    return result;
  }


  function applyFilters() {
    const all = getAllRecipes();

    const selectedCategories = getSelectedCategories();
    const selectedTimes = getSelectedFromSection("время готовки");
    const selectedDifficulties = getSelectedFromSection("сложность");
    const selectedCalories = getSelectedFromSection("калорийность");

    const searchText = searchInput
      ? searchInput.value.trim().toLowerCase()
      : "";

    const timeLimits = [];
    for (let i = 0; i < selectedTimes.length; i++) {
      timeLimits.push(parseNumber(selectedTimes[i]));
    }

    filteredRecipes = [];

    for (let i = 0; i < all.length; i++) {
      const recipe = all[i];
      let show = true;

      if (selectedCategories.length > 0) {
        const cat = recipe.cat.toLowerCase();
        let catOk = false;

        for (let j = 0; j < selectedCategories.length; j++) {
          const selCat = selectedCategories[j];
          if (cat === selCat || cat.indexOf(selCat) !== -1 || selCat.indexOf(cat) !== -1) {
            catOk = true;
          }
        }

        if (!catOk) show = false;
      }

      if (show && timeLimits.length > 0) {
        const recipeTime = parseNumber(recipe.time);
        let timeOk = false;

        for (let j = 0; j < timeLimits.length; j++) {
          if (recipeTime > 0 && recipeTime <= timeLimits[j]) {
            timeOk = true;
          }
        }

        if (!timeOk) show = false;
      }

      if (show && selectedDifficulties.length > 0) {
        if (selectedDifficulties.indexOf("любая") === -1) {
          const diff = recipe.diff.toLowerCase();
          let diffOk = false;

          for (let j = 0; j < selectedDifficulties.length; j++) {
            if (diff === selectedDifficulties[j]) {
              diffOk = true;
            }
          }

          if (!diffOk) show = false;
        }
      }

      if (show && selectedCalories.length > 0) {
        const recipeCal = parseNumber(recipe.cal);
        let calOk = false;

        for (let j = 0; j < selectedCalories.length; j++) {
          const text = selectedCalories[j];

          if (text.indexOf("до 300") !== -1 && recipeCal <= 300) {
            calOk = true;
          }
          if ((text.indexOf("300") !== -1 && text.indexOf("500") !== -1) &&
            recipeCal >= 300 && recipeCal <= 500) {
            calOk = true;
          }
          if (text.indexOf("более 500") !== -1 && recipeCal > 500) {
            calOk = true;
          }
        }

        if (!calOk) show = false;
      }

      if (show && searchText !== "") {
        if (recipe.title.toLowerCase().indexOf(searchText) === -1) {
          show = false;
        }
      }

      if (show) {
        filteredRecipes.push(recipe);
      }
    }

    currentPage = 1;
    showPage(1);
  }

  function renderPagination(totalPages) {
    if (!pagination) return;

    pagination.innerHTML = "";

    for (let i = 1; i <= totalPages; i++) {
      const btn = document.createElement("span");
      btn.className = "page";
      if (i === currentPage) {
        btn.classList.add("active");
      }
      btn.textContent = i;
      pagination.appendChild(btn);
    }

    const nextBtn = document.createElement("span");
    nextBtn.className = "page more";
    nextBtn.textContent = "Далее →";
    pagination.appendChild(nextBtn);
  }

  function showPage(pageNumber) {
    let totalPages = Math.ceil(filteredRecipes.length / RECIPES_PER_PAGE);
    if (totalPages === 0) totalPages = 1;

    if (pageNumber < 1) pageNumber = 1;
    if (pageNumber > totalPages) pageNumber = totalPages;

    currentPage = pageNumber;

    const startIndex = (currentPage - 1) * RECIPES_PER_PAGE;
    const pageRecipes = filteredRecipes.slice(startIndex, startIndex + RECIPES_PER_PAGE);

    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const recipe = pageRecipes[i];

      if (!recipe) {
        card.classList.add("hidden");
        card.innerHTML = "";
        continue;
      }

      card.classList.remove("hidden");

      card.innerHTML = `
                    <div class="grid_img-wrap">
                        <img class="grid_img" src="${recipe.img}" alt="">
                        <button class="card_delete" title="Удалить рецепт">✕</button>
                        <button class="card_heart">♡</button>
                    </div>
                    <div class="grid_body">
                        <div class="grid_category">${recipe.cat}</div>
                        <h3 class="grid_title">${recipe.title}</h3>
                        <div class="grid_meta">
                            <span class="grid_cal grid_calories">${recipe.cal}</span>
                            <div class="grid_meta-right">
                                <span class="grid_time">⏱ ${recipe.time}</span>
                                <span class="grid_diff grid_difficulty">${recipe.diff}</span>
                            </div>
                        </div>
                    </div>
                `;
    }

    renderPagination(totalPages);
    makeHeartColor();
  }

  if (pagination) {
    pagination.addEventListener("click", function (event) {
      const target = event.target;
      if (!target.classList.contains("page")) return;

      const text = target.textContent.trim();
      const totalPages = Math.ceil(filteredRecipes.length / RECIPES_PER_PAGE);

      if (text === "Далее →") {
        if (currentPage < totalPages) {
          showPage(currentPage + 1);
        }
      } else if (text === "…") {
        return;
      } else {
        const pageNumber = parseInt(text, 10);
        if (!isNaN(pageNumber)) {
          showPage(pageNumber);
        }
      }
    });
  }

  gridi.addEventListener("click", function (event) {
    if (!event.target.classList.contains("card_delete")) return;

    const card = event.target.closest(".grid");
    const title = card.querySelector(".grid_title").textContent;

    const saved = getSavedRecipes();
    let foundInSaved = false;

    for (let i = 0; i < saved.length; i++) {
      if (saved[i].title === title) {
        foundInSaved = true;
        break;
      }
    }

    if (foundInSaved) {
      const newSaved = [];
      for (let i = 0; i < saved.length; i++) {
        if (saved[i].title !== title) {
          newSaved.push(saved[i]);
        }
      }
      saveRecipes(newSaved);
    } else {
      const deleted = getDeletedRecipes();
      if (deleted.indexOf(title) === -1) {
        deleted.push(title);
        saveDeletedRecipes(deleted);
      }
    }

    applyFilters();
  });

  if (sidebar) {
    const checkboxes = sidebar.querySelectorAll(".checkbox");
    checkboxes.forEach(function (checkbox) {
      checkbox.addEventListener("change", applyFilters);
    });

    if (resetButton) {
      resetButton.addEventListener("click", function () {
        checkboxes.forEach(function (checkbox) {
          checkbox.checked = false;
        });
        if (searchInput) searchInput.value = "";
        applyFilters();
      });
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", applyFilters);
  }

  applyFilters();
}


const newRecipeForm = document.querySelector("#newRecipeForm");

if (newRecipeForm !== null) {
  const menuLinks = document.querySelectorAll(".profile-menu_item");
  const favHeader = document.querySelector(".fav-header");
  const favGrid = document.querySelector("#favGrid");
  const closeFormBtn = document.querySelector("#closeFormBtn");
  const publishRecipeBtn = document.querySelector("#publishRecipeBtn");

  const recipeTitle = document.querySelector("#recipeTitle");
  const recipeCategory = document.querySelector("#recipeCategory");
  const recipeTime = document.querySelector("#recipeTime");
  const recipeCalories = document.querySelector("#recipeCalories");
  const recipeDifficulty = document.querySelector("#recipeDifficulty");
  const recipeImage = document.querySelector("#recipeImage");

  for (let i = 0; i < menuLinks.length; i++) {
    const link = menuLinks[i];

    if (link.textContent.indexOf("Добавить рецепт") !== -1) {
      link.addEventListener("click", function (event) {
        event.preventDefault();

        if (favHeader) favHeader.classList.add("hidden");
        if (favGrid) favGrid.classList.add("hidden");
        newRecipeForm.classList.remove("hidden");
      });
    }
  }

  if (closeFormBtn) {
    closeFormBtn.addEventListener("click", function () {
      newRecipeForm.classList.add("hidden");
      if (favHeader) favHeader.classList.remove("hidden");
      if (favGrid) favGrid.classList.remove("hidden");
    });
  }

  if (publishRecipeBtn) {
    publishRecipeBtn.addEventListener("click", function () {
      const title = recipeTitle.value.trim();
      const category = recipeCategory.value;
      const time = recipeTime.value.trim();
      const calories = recipeCalories ? recipeCalories.value.trim() : "";
      const difficulty = recipeDifficulty ? recipeDifficulty.value : "Простая";

      if (title === "") {
        alert("Введите название рецепта");
        return;
      }

      const timeText = time !== "" ? time + " мин" : "— мин";
      const calText = calories !== "" ? calories + "кк" : "— кк";

      if (recipeImage.files.length > 0) {
        const reader = new FileReader();

        reader.onload = function () {
          saveNewRecipe(title, category, timeText, calText, difficulty, reader.result);
        };

        reader.readAsDataURL(recipeImage.files[0]);
      } else {
        saveNewRecipe(title, category, timeText, calText, difficulty, "");
      }
    });
  }

  function saveNewRecipe(title, category, time, cal, diff, imgData) {
    const saved = getSavedRecipes();

    saved.push({
      title: title,
      cat: category,
      time: time,
      cal: cal,
      diff: diff,
      img: imgData
    });

    saveRecipes(saved);

    recipeTitle.value = "";
    recipeTime.value = "";
    if (recipeCalories) recipeCalories.value = "";
    recipeImage.value = "";

    newRecipeForm.classList.add("hidden");
    if (favHeader) favHeader.classList.remove("hidden");
    if (favGrid) favGrid.classList.remove("hidden");

    alert("Рецепт сохранён. Он появится в каталоге рецептов.");
  }
}

