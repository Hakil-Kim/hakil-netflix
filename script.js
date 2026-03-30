const API_KEY = '0064defed69310f6ffb338d97ff968c0';
const BASE_URL = 'https://api.themoviedb.org/3/movie/now_playing';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500/';
const BACKDROP_BASE_URL = 'https://image.tmdb.org/t/p/original/';
const DETAIL_BASE_URL = 'https://api.themoviedb.org/3/movie/';

const movieGrid = document.getElementById('movie-grid');
const heroTitle = document.getElementById('hero-title');
const heroOverview = document.getElementById('hero-overview');
const heroBackground = document.getElementById('hero-background');
const paginationContainer = document.getElementById('pagination');

// Modal Elements
const movieModal = document.getElementById('movie-modal');
const modalClose = document.getElementById('modal-close');
const modalBackdrop = document.getElementById('modal-backdrop');
const modalTitle = document.getElementById('modal-title');
const modalDate = document.getElementById('modal-date');
const modalRuntime = document.getElementById('modal-runtime');
const modalRating = document.getElementById('modal-rating');
const modalTagline = document.getElementById('modal-tagline');
const modalOverview = document.getElementById('modal-overview');
const modalGenres = document.getElementById('modal-genres');
const heroInfoBtn = document.getElementById('hero-info-btn');

let currentPage = 1;
let currentHeroMovieId = null;

// 영화 데이터 가져오기
async function fetchMovies(page = 1) {
    try {
        const url = `${BASE_URL}?api_key=${API_KEY}&language=ko-KR&region=KR&page=${page}`;
        const response = await fetch(url);
        const data = await response.json();

        const movies = data.results;
        const totalPages = data.total_pages;

        if (movies && movies.length > 0) {
            // 메인 히어로 섹션은 1페이지 로딩 시에만 첫 번째 영화로 설정 (선택 사항)
            if (page === 1) {
                displayHero(movies[0]);
            }
            displayMovies(movies);
            renderPagination(page, totalPages);
        }
    } catch (error) {
        console.error('영화를 불러오는 중 오류 발생:', error);
        heroTitle.textContent = '데이터를 불러올 수 없습니다.';
    }
}

// 히어로 섹션 설정
function displayHero(movie) {
    currentHeroMovieId = movie.id;
    heroTitle.textContent = movie.title;
    heroOverview.textContent = movie.overview || '상세 설명이 없습니다.';
    heroBackground.style.backgroundImage = `url(${BACKDROP_BASE_URL}${movie.backdrop_path})`;
}

// 영화 목록 그리드 표시
function displayMovies(movies) {
    movieGrid.innerHTML = '';

    movies.forEach(movie => {
        const movieCard = document.createElement('div');
        movieCard.classList.add('movie-card');

        const posterPath = movie.poster_path
            ? `${IMAGE_BASE_URL}${movie.poster_path}`
            : 'https://via.placeholder.com/500x750?text=No+Image';

        movieCard.innerHTML = `
            <img src="${posterPath}" alt="${movie.title}">
            <div class="movie-card__info">
                <p class="movie-card__title">${movie.title}</p>
                <p class="movie-card__date">📅 ${movie.release_date}</p>
                <p style="font-size: 0.7rem; margin-top: 5px;">⭐ ${movie.vote_average}</p>
            </div>
        `;

        // 카드 클릭 시 상세 정보 모달 표시
        movieCard.addEventListener('click', () => {
            showMovieDetails(movie.id);
        });

        movieGrid.appendChild(movieCard);
    });
}

// 페이지네이션 렌더링
function renderPagination(current, total) {
    paginationContainer.innerHTML = '';

    // 최대 표시할 페이지 번호 개수
    const maxPagesToShow = 5;
    let startPage = Math.max(1, current - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(total, startPage + maxPagesToShow - 1);

    if (endPage - startPage + 1 < maxPagesToShow) {
        startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    // 이전 버튼
    const prevBtn = document.createElement('button');
    prevBtn.textContent = '이전';
    prevBtn.disabled = current === 1;
    prevBtn.onclick = () => {
        currentPage = current - 1;
        fetchMovies(currentPage);
        scrollToGrid();
    };
    paginationContainer.appendChild(prevBtn);

    // 페이지 번호 버튼
    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.textContent = i;
        if (i === current) pageBtn.classList.add('active');
        pageBtn.onclick = () => {
            currentPage = i;
            fetchMovies(currentPage);
            scrollToGrid();
        };
        paginationContainer.appendChild(pageBtn);
    }

    // 다음 버튼
    const nextBtn = document.createElement('button');
    nextBtn.textContent = '다음';
    nextBtn.disabled = current === total;
    nextBtn.onclick = () => {
        currentPage = current + 1;
        fetchMovies(currentPage);
        scrollToGrid();
    };
    paginationContainer.appendChild(nextBtn);
}

// 상세 정보 가져오기 및 모달 표시
async function showMovieDetails(movieId) {
    try {
        // 모달 초기 상태 (로딩 표시 가능)
        movieModal.classList.add('show');
        document.body.style.overflow = 'hidden'; // 스크롤 방지

        const url = `${DETAIL_BASE_URL}${movieId}?api_key=${API_KEY}&language=ko-KR`;
        const response = await fetch(url);
        const movie = await response.json();

        // 데이터 채우기
        modalTitle.textContent = movie.title;
        modalBackdrop.style.backgroundImage = `url(${BACKDROP_BASE_URL}${movie.backdrop_path || movie.poster_path})`;
        modalDate.textContent = `📅 ${movie.release_date.split('-')[0]}`;
        modalRuntime.textContent = `⏱️ ${movie.runtime}분`;
        modalRating.textContent = `⭐ ${movie.vote_average.toFixed(1)}`;
        modalTagline.textContent = movie.tagline || '';
        modalOverview.textContent = movie.overview || '상세 설명이 없습니다.';

        // 장르 채우기
        modalGenres.innerHTML = '';
        movie.genres.forEach(genre => {
            const span = document.createElement('span');
            span.classList.add('modal__genre');
            span.textContent = genre.name;
            modalGenres.appendChild(span);
        });

    } catch (error) {
        console.error('상세 정보를 가져오는 중 오류 발생:', error);
        closeModal();
    }
}

function closeModal() {
    movieModal.classList.remove('show');
    document.body.style.overflow = 'auto'; // 스크롤 복구
}

// 모달 닫기 이벤트
modalClose.addEventListener('click', closeModal);
window.addEventListener('click', (e) => {
    if (e.target === document.querySelector('.modal__overlay')) {
        closeModal();
    }
});

// 히어로 섹션 상세 정보 버튼 클릭 이벤트
heroInfoBtn.addEventListener('click', () => {
    if (currentHeroMovieId) {
        showMovieDetails(currentHeroMovieId);
    }
});

// ESC 키로 모달 닫기
window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && movieModal.classList.contains('show')) {
        closeModal();
    }
});

function scrollToGrid() {
    const movieSection = document.querySelector('.movies-section');
    movieSection.scrollIntoView({ behavior: 'smooth' });
}

// 헤더 스크롤 효과
window.addEventListener('scroll', () => {
    const header = document.getElementById('header');
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});

// 초기화
fetchMovies(currentPage);

