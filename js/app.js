const App = {
    currentBooks: [],
    editingId: null,

    async init() {
        UI.init();
        this.setupEventListeners();
        await this.loadBooks();
    },

    setupEventListeners() {
        UI.elements.searchBtn.addEventListener('click', () => this.handleSearch());
        
        UI.elements.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSearch();
            }
        });

        UI.elements.addBookBtn.addEventListener('click', () => this.openAddModal());

        UI.elements.closeModal.addEventListener('click', () => UI.closeModal());

        UI.elements.modal.addEventListener('click', (e) => {
            if (e.target === UI.elements.modal) {
                UI.closeModal();
            }
        });

        UI.elements.bookForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit();
        });

        UI.elements.booksContainer.addEventListener('click', (e) => {
            const action = e.target.dataset.action;
            const id = e.target.dataset.id;

            if (action === 'edit') {
                this.handleEdit(parseInt(id));
            } else if (action === 'delete') {
                this.handleDelete(parseInt(id));
            }
        });
    },

    async loadBooks() {
        UI.showLoading();

        try {
            const response = await API.getAllBooks();

            if (response.success) {
                this.currentBooks = response.data;
                UI.displayBooks(this.currentBooks);
                this.updateStats();
            } else {
                UI.showError(response.error || 'Failed to load books');
            }
        } catch (error) {
            UI.showError('An error occurred while loading books');
        } finally {
            UI.hideLoading();
        }
    },

    async handleSearch() {
        const query = UI.getSearchQuery();
        const filterType = UI.getFilterType();

        UI.showLoading();

        try {
            const response = await API.searchBooks(query, filterType);

            if (response.success) {
                this.currentBooks = response.data;
                UI.displayBooks(this.currentBooks);
                this.updateStats();
            } else {
                UI.showError(response.error || 'Search failed');
            }
        } catch (error) {
            UI.showError('An error occurred during search');
        } finally {
            UI.hideLoading();
        }
    },

    openAddModal() {
        this.editingId = null;
        UI.clearForm();
        UI.openModal('Add New Book');
    },

    async handleEdit(id) {
        this.editingId = id;

        UI.showLoading();

        try {
            const response = await API.getBookById(id);

            if (response.success) {
                UI.fillForm(response.data);
                UI.openModal('Edit Book');
            } else {
                UI.showError(response.error || 'Book not found');
            }
        } catch (error) {
            UI.showError('Failed to load book details');
        } finally {
            UI.hideLoading();
        }
    },

    async handleDelete(id) {
        if (!confirm('Are you sure you want to delete this book?')) {
            return;
        }

        UI.showLoading();

        try {
            const response = await API.deleteBook(id);

            if (response.success) {
                await this.loadBooks();
            } else {
                UI.showError(response.error || 'Failed to delete book');
            }
        } catch (error) {
            UI.showError('An error occurred while deleting');
        } finally {
            UI.hideLoading();
        }
    },

    async handleFormSubmit() {
        const formData = UI.getFormData();

        if (!formData.title || !formData.author || !formData.year) {
            UI.showError('Please fill in all required fields');
            return;
        }

        UI.showLoading();

        try {
            let response;

            if (this.editingId) {
                response = await API.updateBook(this.editingId, formData);
            } else {
                response = await API.createBook(formData);
            }

            if (response.success) {
                UI.closeModal();
                await this.loadBooks();
            } else {
                UI.showError(response.error || 'Failed to save book');
            }
        } catch (error) {
            UI.showError('An error occurred while saving');
        } finally {
            UI.hideLoading();
        }
    },

    updateStats() {
        const stats = API.getStats();
        UI.updateStats(stats.totalBooks, this.currentBooks.length);
    }
};

document.addEventListener('DOMContentLoaded', () => {
    App.init();
});