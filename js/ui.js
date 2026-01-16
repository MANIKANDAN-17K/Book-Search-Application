const UI = {
    elements: {
        searchInput: null,
        filterSelect: null,
        searchBtn: null,
        addBookBtn: null,
        booksContainer: null,
        loading: null,
        errorMessage: null,
        totalBooks: null,
        searchResults: null,
        modal: null,
        closeModal: null,
        bookForm: null,
        modalTitle: null
    },

    init() {
        this.elements.searchInput = document.getElementById('searchInput');
        this.elements.filterSelect = document.getElementById('filterSelect');
        this.elements.searchBtn = document.getElementById('searchBtn');
        this.elements.addBookBtn = document.getElementById('addBookBtn');
        this.elements.booksContainer = document.getElementById('booksContainer');
        this.elements.loading = document.getElementById('loading');
        this.elements.errorMessage = document.getElementById('errorMessage');
        this.elements.totalBooks = document.getElementById('totalBooks');
        this.elements.searchResults = document.getElementById('searchResults');
        this.elements.modal = document.getElementById('addBookModal');
        this.elements.closeModal = document.getElementById('closeModal');
        this.elements.bookForm = document.getElementById('bookForm');
        this.elements.modalTitle = document.getElementById('modalTitle');
    },

    showLoading() {
        this.elements.loading.classList.add('show');
    },

    hideLoading() {
        this.elements.loading.classList.remove('show');
    },

    showError(message) {
        this.elements.errorMessage.textContent = message;
        this.elements.errorMessage.classList.add('show');
        
        setTimeout(() => {
            this.elements.errorMessage.classList.remove('show');
        }, 5000);
    },

    updateStats(totalBooks, searchResults) {
        this.elements.totalBooks.textContent = totalBooks;
        this.elements.searchResults.textContent = searchResults;
    },

    displayBooks(books) {
        if (books.length === 0) {
            this.showEmptyState();
            return;
        }

        const booksHTML = books.map(book => this.createBookCard(book)).join('');
        
        this.elements.booksContainer.innerHTML = `
            <div class="books-grid">
                ${booksHTML}
            </div>
        `;
    },

    createBookCard(book) {
        return `
            <div class="book-card" data-id="${book.id}">
                <div class="book-cover"></div>
                <div class="book-info">
                    <div class="book-title">${this.escapeHtml(book.title)}</div>
                    <div class="book-author">by ${this.escapeHtml(book.author)}</div>
                    <div class="book-year">${book.year}</div>
                    <div class="book-description">${this.escapeHtml(book.description)}</div>
                    <div class="book-actions">
                        <button class="btn btn-primary" data-action="edit" data-id="${book.id}">
                            Edit
                        </button>
                        <button class="btn btn-danger" data-action="delete" data-id="${book.id}">
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    showEmptyState() {
        this.elements.booksContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📖</div>
                <div class="empty-state-text">No books found</div>
                <p>Try adjusting your search criteria</p>
            </div>
        `;
    },

    openModal(title = 'Add New Book') {
        this.elements.modalTitle.textContent = title;
        this.elements.modal.classList.add('show');
    },

    closeModal() {
        this.elements.modal.classList.remove('show');
        this.elements.bookForm.reset();
    },

    fillForm(book) {
        document.getElementById('bookId').value = book.id;
        document.getElementById('titleInput').value = book.title;
        document.getElementById('authorInput').value = book.author;
        document.getElementById('yearInput').value = book.year;
        document.getElementById('descriptionInput').value = book.description;
    },

    getFormData() {
        return {
            id: document.getElementById('bookId').value,
            title: document.getElementById('titleInput').value.trim(),
            author: document.getElementById('authorInput').value.trim(),
            year: parseInt(document.getElementById('yearInput').value),
            description: document.getElementById('descriptionInput').value.trim()
        };
    },

    clearForm() {
        this.elements.bookForm.reset();
        document.getElementById('bookId').value = '';
    },

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return String(text).replace(/[&<>"']/g, m => map[m]);
    },

    getSearchQuery() {
        return this.elements.searchInput.value;
    },

    getFilterType() {
        return this.elements.filterSelect.value;
    }
};