const pokemonContainer = document.getElementById("pokemon-container");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const pageNumbers = document.getElementById("page-numbers");
const detailContainer = document.getElementById("detailContainer");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const suggestionsContainer = document.getElementById("suggestions");
const shinyToggle = document.getElementById("shinyToggle");
const pokemonDisplay = document.getElementById("pokemonDisplay");

let allPokemon = [];
let currentPage = 1;
let numberGeneration = 1;
const pokemonsPerPage = 10;

const generationRanges = {
  1: [1, 151],
  2: [152, 251],
  3: [252, 386],
  4: [387, 493],
  5: [494, 649],
  6: [650, 721],
  7: [722, 809],
  8: [810, 905],
  9: [906, 1025],
};
//obtener url
function getIdFromUrl(url) {
  const match = url.match(/\/pokemon\/(\d+)\//);
  return match ? parseInt(match[1]) : null;
}
//buscar gradientes por nombre
function getTypeGradient(type) {
  const gradients = {
    normal: "linear-gradient( #131b2a, #f8f8d7ff, #A8A77A )",
    fire: "linear-gradient( #131b2a, #ffcd97ff, #EE8130)",
    water: "linear-gradient( #131b2a, #98B9F8, #6390F0)",
    electric: "linear-gradient( #131b2a, #F9E17C, #F7D02C)",
    grass: "linear-gradient( #131b2a, #B5D48B, #7AC74C)",
    ice: "linear-gradient( #131b2a, #BEE8E7, #96D9D6)",
    fighting: "linear-gradient(  #131b2a, #D96D6B, #C22E28)",
    poison: "linear-gradient(  #131b2a, #C57FC4, #A33EA1)",
    ground: "linear-gradient(  #131b2a, #F0D88D, #b79c5aff)",
    flying: "linear-gradient(  #131b2a, #BDB4F9, #A98FF3)",
    psychic: "linear-gradient(  #131b2a, #F99DB7, #F95587)",
    bug: "linear-gradient(  #131b2a, #C4D163, #A6B91A)",
    rock: "linear-gradient(  #131b2a, #D1C46A, #B6A136)",
    ghost: "linear-gradient(  #131b2a, #9E84B8, #735797)",
    dragon: "linear-gradient(  #131b2a, #9E8EF9, #6F35FC)",
    dark: "linear-gradient(  #131b2a, #9B8A7C, #705746)",
    steel: "linear-gradient(  #131b2a, #D2D2E1, #B7B7CE)",
    fairy: "linear-gradient(  #131b2a, #e9a9c4ff, #fe87c3ff)",
  };
  return gradients[type] || "linear-gradient()  #131b2a, #e9a9c4ff, #fe87c3ff)";
}

function getTypeId(typeName) {
  const types = {
    normal: 1,
    fighting: 2,
    flying: 3,
    poison: 4,
    ground: 5,
    rock: 6,
    bug: 7,
    ghost: 8,
    steel: 9,
    fire: 10,
    water: 11,
    grass: 12,
    electric: 13,
    psychic: 14,
    ice: 15,
    dragon: 16,
    dark: 17,
    fairy: 18,
  };
  return types[typeName] || 1;
}

function convertTypeNameSpanish(typeName) {
  const types = {
    1: "Normal",
    2: "Luchador",
    3: "Volador",
    4: "Veneno",
    5: "Tierra",
    6: "Roca",
    7: "Insecto",
    8: "Fantasma",
    9: "Metal",
    10: "Fuego",
    11: "Agua",
    12: "Hierba",
    13: "Electrico",
    14: "Psiquico",
    15: "Hielo",
    16: "Dragon",
    17: "Oscuro",
    18: "Hada",
  };
  return types[typeName] || "????";
}

function getTypeColor(typeName) {
  //Funcion que recibe un tipo Pokémon y devuelve un color
  const colors = {
    1: "#A8A77A",
    10: "#EE8130",
    11: "#6390F0",
    13: "#F7D02C",
    12: "#7AC74C",
    15: "#96D9D6",
    2: "#C22E28",
    4: "#A33EA1",
    5: "#E2BF65",
    3: "#A98FF3",
    14: "#F95587",
    7: "#A6B91A",
    6: "#B6A136",
    8: "#735797",
    16: "#6F35FC",
    17: "#705746",
    9: "#B7B7CE",
    18: "#D685AD",
  };
  return colors[typeName] || "#ccc";
}

function getStatColor(statName) {
  switch (statName) {
    case "hp":
      return "#2ecc71";
    case "attack":
      return "#e74c3c";
    case "defense":
      return "#1b1a17ff";
    case "special-attack":
      return "#9b59b6";
    case "special-defense":
      return "#38596eff";
    case "speed":
      return "#22bfe6ff";
    default:
      return "#95a5a6";
  }
}

function getColor(color) {
  const pokemonColor = {
    yellow: "amarillo",
    blue: "azul",
    black: "negro",
    green: "verde",
    red: "rojo",
    orange: "naranja",
    brown: "cafe",
    purple: "morado",
    pink: "rosado",
    gray: "gris",
    white: "blanco",
  };
  return pokemonColor[color] || "neutro";
}

function getPokemonImage(data) {
  return shinyToggle.checked
    ? data.sprites.front_shiny || data.sprites.front_default //si esta marcado usa la imagen del shiny y si no existiera pone la normal
    : data.sprites.front_default; //si no muestra la normal
}

// Actualiza imagen shiny o normal cuando se cambia checkbox
shinyToggle.addEventListener("change", () => {
  if (!pokemonDisplay.firstChild) return; //Si no hay ningún Pokémon mostrado, no hace nada
  const name = pokemonDisplay.querySelector(".pokemon-name").textContent;
  fetchPokemonDetail(name); //Si sí hay, toma el nombre del Pokémon actual y vuelve a llamar a fetchAndShowPokemon con ese nombre
});

async function getAllPokemon() {
  const res = await fetch("https://pokeapi.co/api/v2/pokemon?limit=1025");
  const data = await res.json();

  allPokemon = data.results.map((p) => ({
    name: p.name,
    url: p.url,
    id: getIdFromUrl(p.url),
  }));

  allPokemon.sort((a, b) => a.id - b.id);

  loadPage(currentPage);
}
// carga/render de pagina
async function loadPage(page) {
  pokemonContainer.innerHTML = "";

  const start = (page - 1) * pokemonsPerPage;
  const end = start + pokemonsPerPage;

  const pokemonsInPage = allPokemon.slice(start, end);

  const detailsPokemon = await Promise.all(
    pokemonsInPage.map(async (p) => {
      const res = await fetch(p.url);
      const details = await res.json();
      return details;
    })
  );

  detailsPokemon.sort((a, b) => a.id - b.id);
  // crear tarjetas
  detailsPokemon.forEach((details) => {
    const typesHTML = details.types
      .map((t) => {
        const nameType = getTypeId(t.type.name);

        let typeInSpanish = convertTypeNameSpanish(nameType);
        let marginColor = getTypeColor(nameType);
        return `<div class="type-container">
        <div class = "type-box-${typeInSpanish}" style="color:black; background-color: ${marginColor}"> ${typeInSpanish.toUpperCase()}</div>          
        </div>`;
      })
      .join("");

    const card = document.createElement("div");
    card.classList.add("card");
    card.style.background = getTypeGradient(details.types[0].type.name);
    card.innerHTML = `
      <img src="${
        details.sprites.other["official-artwork"].front_default
      }" alt="${details.name}">
      <div class="pokemon-name" style="color:black">${details.name.toUpperCase()}</div>
      <p style="color:black">#${details.id.toString().padStart(4, "0")}</p>
      <div class="type-container" >${typesHTML}</div>
    `;
    pokemonContainer.appendChild(card);
    console.log(details.id);

    card.addEventListener("click", () => {
      fetchPokemonDetail(details.id);
    });
  });

  renderPageNumbers();
}
//funcion para mostrar sugerencias en div's
function showSuggestions(value) {
  suggestionsContainer.innerHTML = "";
  if (!value) return;

  const filtered = allPokemon.filter((p) =>
    p.name.toLowerCase().startsWith(value.toLowerCase())
  );

  filtered.slice(0, 5).forEach((pokemon) => {
    const div = document.createElement("div");
    div.textContent = pokemon.name;
    div.classList.add("suggestion-item");
    div.addEventListener("click", () => {
      searchInput.value = pokemon.name;
      suggestionsContainer.innerHTML = "";
      //   fetchAndShowPokemon(pokemon.name);
      fetchPokemonDetail(pokemon.name);
    });
    suggestionsContainer.appendChild(div);
  });
}
//evento del input de busqueda
searchInput.addEventListener("input", () => {
  showSuggestions(searchInput.value);
});
//evento de boton de submit
searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  suggestionsContainer.innerHTML = "";
  fetchPokemonDetail(searchInput.value);
});
//renderizado de  botones de nro de pagina
function renderPageNumbers() {
  pageNumbers.innerHTML = "";
  const totalPages = Math.ceil(allPokemon.length / pokemonsPerPage);
  const maxVisiblePages = 3;

  function createPageButton(page) {
    const btn = document.createElement("button");
    btn.className = "numbers";
    btn.textContent = page;
    if (page === currentPage) btn.classList.add("active");
    btn.addEventListener("click", () => {
      currentPage = page;
      loadPage(currentPage);
    });
    pageNumbers.appendChild(btn);
  }

  // botón primera página
  if (currentPage > 1) {
    createPageButton(1);
  }

  // elipsis antes del rango si es necesario
  if (currentPage > maxVisiblePages) {
    const dots = document.createElement("span");
    dots.textContent = "...";
    pageNumbers.appendChild(dots);
  }

  // páginas alrededor de la actual
  const startPage = Math.max(2, currentPage - 1);
  const endPage = Math.min(totalPages - 1, currentPage + 1);

  for (let i = startPage; i <= endPage; i++) {
    createPageButton(i);
  }

  if (currentPage < totalPages - (maxVisiblePages - 1)) {
    const dots = document.createElement("span");
    dots.textContent = "...";
    pageNumbers.appendChild(dots);
  }

  // botón última página
  if (currentPage < totalPages) {
    createPageButton(totalPages);
  }
}
//evento de boton atras
prevBtn.addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    loadPage(currentPage);
  }
});

//evento de boton adelante
nextBtn.addEventListener("click", () => {
  const totalPages = Math.ceil(allPokemon.length / pokemonsPerPage);
  if (currentPage < totalPages) {
    currentPage++;
    loadPage(currentPage);
  }
});

async function fetchPokemonDetail(id) {
  try {
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    if (!res.ok) throw new Error("Pokémon no encontrado");
    const data = await res.json();

    const speciesRes = await fetch(data.species.url);
    const speciesData = await speciesRes.json();

    const flavorEntry = speciesData.flavor_text_entries.find(
      //Busca la descripcion en español dentro de flavor_text_entries
      (entry) => entry.language.name === "es"
    );

    const description = flavorEntry
      ? flavorEntry.flavor_text.replace(/\f/g, " ")
      : "Descripción no disponible";
    //si la encuentra, limpia caracteres extraños (\f) y la usa; si no, usa un texto por defecto

    const mainType = data.types[0].type.name;

    // Tipos con iconos
    const typesHTML = data.types
      .map((t) => {
        const typeId = getTypeId(t.type.name);
        return `<img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/types/generation-viii/sword-shield/${typeId}.png" alt="${t.type.name}" title="${t.type.name}" />`;
      })
      .join("");

    // Stats con barras
    const statsHTML = data.stats
      .map((s) => {
        const percent = Math.min((s.base_stat / 255) * 100, 100); //Calcula un porcentaje para la barra de progreso relativa al maximo (255)
        return `
            <div class="stat">
              <div class="stat-name">${s.stat.name.toUpperCase()}</div>
              <div class="stat-bar-container">
                <div class="stat-bar" style="width: ${percent}%; background-color: ${getStatColor(
          s.stat.name
        )};"></div>
              </div>
            </div>`;
      })
      .join("");

    // Movimientos aleatorios (3 máximo)
    const movesRandom = [];
    if (data.moves.length > 0) {
      while (movesRandom.length < 3 && movesRandom.length < data.moves.length) {
        const randMove =
          data.moves[Math.floor(Math.random() * data.moves.length)].move.name;
        if (!movesRandom.includes(randMove)) movesRandom.push(randMove);
      }
    }

    // let movesHTML = data.moves[0].move.name;

    let colorHTML = speciesData.color.name;
    colorHTML = getColor(colorHTML);
    console.log(colorHTML);

    let abilitiHTML = data.abilities[0].ability.name;

    const movesHTML =
      movesRandom.length > 0 ? movesRandom.join(", ") : "No tiene movimientos";

    detailContainer.innerHTML = `
        <div class="col-1">
          <div class="img-wrapper" style="background: ${getTypeGradient(
            mainType
          )};">
            <img src="${
              data.sprites.other["official-artwork"].front_default
            }" alt="${data.name}" />
          </div>

          <div class="name-detail">
          <h2>${data.name}</h2>
          <div class="pokemon-id">#${data.id.toString().padStart(3, "0")}</div>
          <p class="description" style="${getTypeColor(
            mainType
          )}">${description}</p>
          </div>
        </div>

        <div class="col-2">          
           <div class="info-row">
            <div class="litle-box"><strong>Color:</strong><br><span class="new-span">${colorHTML}</span></div>
            <div class="litle-box"><strong>Altura:</strong><br><span class="new-span">${(
              data.height / 10
            ).toFixed(1)} m</span></div>
            <div class="litle-box"><strong>Peso:</strong><br><span class="new-span">${(
              data.weight / 10
            ).toFixed(1)} kg</span></div>
            <div class="litle-box"><strong>Tipo(s):</strong><br><br></div>
            <div class="types-container">${typesHTML}</div>
            
                <div class="col-4">
                <div class="moves">
                    <h3>Movimientos:</h3>
                        <div class="moves-list">${movesHTML}</div>
                </div>
                <div class="abiliti">
                    <h3>Habilidad Principal:</h3>
                     <div class="moves-list">${abilitiHTML}</div>
                </div>
            </div>
            </div>
          </div>
         
          <div class="col-3">
            <div class="stats-container">
            <h2 style="text-align:center; font-weight:700; margin-bottom: 12px;">Estadísticas Base</h2>
            ${statsHTML}
            </div>
          </div>

          
        `;
    //Inserta en el contenedor HTML toda la informacion: imagen con fondo degradado, nombre, ID, tipos, descripcion, altura, peso, barras de estadisticas y movimientos
  } catch (error) {
    detailContainer.innerHTML = `<p style="color:#e74c3c;">Error cargando detalle: ${error.message}</p>`;
  }
}

// if (pokemonId) fetchPokemonDetail(pokemonId);
// else detailContainer.innerHTML = "<p>ID de Pokémon no especificado.</p>";

getAllPokemon();
