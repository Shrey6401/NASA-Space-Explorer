// NASA API Configuration

const API_KEY = "NWkCKbKjnjk9C7JDwCRHpwmGbKCrjmKmmGDqqfrf";

const API_URL = "https://science.nasa.gov/wp-json/wp/v2/apod-basic/";

const STORAGE_KEY = "searches";


// HTML Elements

const searchForm = document.getElementById("search-form");

const searchInput = document.getElementById("search-input");

const imageContainer = document.getElementById("current-image-container");

const searchHistory = document.getElementById("search-history");

const searchButton = document.getElementById("search-button");

const historyCount = document.getElementById("history-count");


// Get Current Local Date

function getLocalDate() {

    const now = new Date();

    const year = now.getFullYear();

    const month = String(now.getMonth() + 1).padStart(2, "0");

    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// Show Loading Message

function showLoading(message = "Loading your view of the universe...") {

    imageContainer.className = "image-panel";

    imageContainer.innerHTML = `
        <div class="loading-state">

            <span class="loader"></span>

            <p>${message}</p>

        </div>
    `;
}


// Show Error Message

function showError(message) {

    imageContainer.className = "image-panel";

    const state = document.createElement("div");

    state.className = "error-state";

    const heading = document.createElement("strong");

    heading.textContent = "We couldn't load that picture.";

    const detail = document.createElement("p");

    detail.textContent = message;

    state.append(heading, detail);

    imageContainer.replaceChildren(state);
}


// Display NASA Image and Information

function displayImage(data) {

    imageContainer.className = "image-panel has-image";

    const visual = document.createElement("div");

    visual.className = "apod-visual";


    // Check whether NASA returned an image or video

    if (data.media_type === "image") {

        const img = document.createElement("img");

        img.className = "apod-image";

        img.src = data.hdurl || data.url;

        img.alt = data.title || "NASA Astronomy Picture of the Day";

        img.loading = "lazy";

        visual.appendChild(img);

    }

    else if (data.media_type === "video") {

        const iframe = document.createElement("iframe");

        iframe.className = "apod-video";

        iframe.src = data.url;

        iframe.title = data.title || "NASA astronomy video";

        iframe.allowFullscreen = true;

        visual.appendChild(iframe);

    }

    else {

        const fallback = document.createElement("p");

        fallback.textContent = "No image preview is available for this entry.";

        visual.appendChild(fallback);

    }


    // Create details section

    const details = document.createElement("div");

    details.className = "apod-details";


    const date = document.createElement("p");

    date.className = "apod-date";

    date.textContent = `Picture of the day · ${data.date || ""}`;


    const title = document.createElement("h2");

    title.textContent = data.title || "Untitled NASA feature";


    const explanation = document.createElement("p");

    explanation.className = "apod-explanation";

    explanation.textContent = data.explanation || "No explanation available.";


    details.append(date, title, explanation);


    // Display copyright if available

    if (data.copyright) {

        const copyright = document.createElement("p");

        copyright.className = "copyright";

        copyright.textContent = `Image credit: ${data.copyright}`;

        details.appendChild(copyright);

    }


    imageContainer.replaceChildren(visual, details);

}


// Fetch Data from NASA API

async function fetchApod(date) {

    const url = new URL(API_URL);

    url.searchParams.set("api_key", API_KEY);

    url.searchParams.set("date", date);


    const response = await fetch(url);


    if (!response.ok) {

        let message = `NASA API returned an error (${response.status}).`;

        try {

            const errorData = await response.json();

            if (errorData.error?.message) {

                message = errorData.error.message;

            }

        } catch (_) {}


        throw new Error(message);

    }


    return response.json();

}


// Automatically Load Today's Image

async function getCurrentImageOfTheDay() {

    const currentDate = getLocalDate();

    showLoading("Fetching today's NASA picture...");


    try {

        const data = await fetchApod(currentDate);

        displayImage(data);

    }

    catch (error) {

        showError(error.message);

    }

}


// Fetch Image for Selected Date

async function getImageOfTheDay(date) {

    if (!date) return;

    showLoading(`Looking up ${date}...`);

    searchButton.disabled = true;


    try {

        const data = await fetchApod(date);

        displayImage(data);


        // Save successful search

        saveSearch(date);

        addSearchToHistory();

    }

    catch (error) {

        showError(error.message);

    }

    finally {

        searchButton.disabled = false;

    }

}


// Save Search in Local Storage

function saveSearch(date) {

    const searches = JSON.parse(

        localStorage.getItem(STORAGE_KEY) || "[]"

    );


    // Avoid duplicate dates

    const updatedSearches = [

        date,

        ...searches.filter(item => item !== date)

    ];


    localStorage.setItem(

        STORAGE_KEY,

        JSON.stringify(updatedSearches)

    );

}


// Display Previous Searches

function addSearchToHistory() {

    const searches = JSON.parse(

        localStorage.getItem(STORAGE_KEY) || "[]"

    );


    searchHistory.replaceChildren();

    historyCount.textContent = searches.length;


    // Display message if history is empty

    if (searches.length === 0) {

        const empty = document.createElement("li");

        empty.className = "empty-history";

        empty.textContent = "Your searched dates will appear here.";

        searchHistory.appendChild(empty);

        return;

    }


    // Display all previously searched dates

    searches.forEach(date => {

        const item = document.createElement("li");

        const link = document.createElement("button");

        link.type = "button";

        link.className = "history-link";

        link.textContent = date;


        // Fetch old image when user clicks a previous date

        link.addEventListener("click", () => {

            searchInput.value = date;

            getImageOfTheDay(date);

        });


        item.appendChild(link);

        searchHistory.appendChild(item);

    });

}


// Handle Search Form Submission

searchForm.addEventListener("submit", event => {

    event.preventDefault();

    const selectedDate = searchInput.value;


    if (!selectedDate) {

        searchInput.focus();

        return;

    }


    getImageOfTheDay(selectedDate);

});


// Prevent Future Dates

searchInput.max = getLocalDate();


// Initialize Application

addSearchToHistory();

getCurrentImageOfTheDay();