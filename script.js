const API_URL = 'http://localhost:3000/movies';

const movieListDiv = document.getElementById('movie-list');
const searchInput = document.getElementById('search-input');
const form = document.getElementById('add-movie-form');

let allMovies = [];

// Fetch all movies initially
function fetchMovies() {
    fetch(API_URL)
        .then(res => res.json())
        .then(data => {
            allMovies = data;
            renderMovies(allMovies);
        })
        .catch(err => console.error("Error fetching movies:", err));
}

// Render movies
function renderMovies(movies) {
    movieListDiv.innerHTML = '';

    if (!movies.length) {
        movieListDiv.innerHTML = `<p>No movies found.</p>`;
        return;
    }

    movies.forEach(movie => {
        const movieDiv = document.createElement('div');
        movieDiv.classList.add('movie-item');
        movieDiv.dataset.id = movie.id;

        movieDiv.innerHTML = `
            <input type="text" value="${movie.title}" class="edit-title">
            <input type="text" value="${movie.genre}" class="edit-genre">
            <input type="number" value="${movie.year}" class="edit-year">
            <button class="save-btn">Save</button>
            <button class="delete-btn">Delete</button>
        `;

        movieListDiv.appendChild(movieDiv);

        // Attach events for this specific movie
        const saveBtn = movieDiv.querySelector('.save-btn');
        const deleteBtn = movieDiv.querySelector('.delete-btn');

        saveBtn.onclick = () => saveMovie(movie.id, movieDiv);
        deleteBtn.onclick = () => deleteMovie(movie.id, movieDiv);
    });
}

// Save (update) a movie
function saveMovie(id, movieDiv) {
    const updatedMovie = {
        title: movieDiv.querySelector('.edit-title').value.trim(),
        genre: movieDiv.querySelector('.edit-genre').value.trim(),
        year: parseInt(movieDiv.querySelector('.edit-year').value)
    };

    if (!updatedMovie.title || !updatedMovie.year) {
        alert("Title and Year are required.");
        return;
    }

    fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedMovie)
    })
        .then(res => res.json())
        .then(() => {
            // Update local data
            const index = allMovies.findIndex(m => m.id === id);
            if (index !== -1) allMovies[index] = { id, ...updatedMovie };
        })
        .catch(err => console.error("Error updating movie:", err));
}

// Delete a movie
function deleteMovie(id, movieDiv) {
    if (!confirm("Are you sure you want to delete this movie?")) return;

    fetch(`${API_URL}/${id}`, { method: 'DELETE' })
        .then(() => {
            // Remove from DOM and local data
            movieDiv.remove();
            allMovies = allMovies.filter(m => m.id !== id);
        })
        .catch(err => console.error("Error deleting movie:", err));
}

// Add new movie
form.addEventListener('submit', e => {
    e.preventDefault();

    const newMovie = {
        title: document.getElementById('title').value.trim(),
        genre: document.getElementById('genre').value.trim(),
        year: parseInt(document.getElementById('year').value)
    };

    if (!newMovie.title || !newMovie.year) {
        alert("Title and Year are required.");
        return;
    }

    fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newMovie)
    })
        .then(res => res.json())
        .then(movie => {
            allMovies.push(movie); // Add to local data
            renderMovies(allMovies); // Render DOM with updated movie
            form.reset();
        })
        .catch(err => console.error("Error adding movie:", err));
});

// Search movies
searchInput.addEventListener('input', () => {
    const term = searchInput.value.toLowerCase();
    const filtered = allMovies.filter(movie =>
        movie.title.toLowerCase().includes(term) ||
        movie.genre.toLowerCase().includes(term)
    );
    renderMovies(filtered);
});

// Initial fetch
fetchMovies();
