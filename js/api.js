const API = {
    baseURL: 'http://localhost:3000/api',

    async handleResponse(response) {
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Request failed');
        }
        
        return data;
    },

    async getAllBooks() {
        try {
            const response = await fetch(`${this.baseURL}/books`);
            return await this.handleResponse(response);
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    async getBookById(id) {
        try {
            const response = await fetch(`${this.baseURL}/books/${id}`);
            return await this.handleResponse(response);
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    async searchBooks(query, filterType = 'all') {
        try {
            const params = new URLSearchParams({
                q: query,
                filter: filterType
            });
            
            const response = await fetch(`${this.baseURL}/books?${params}`);
            return await this.handleResponse(response);
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    async createBook(bookData) {
        try {
            const response = await fetch(`${this.baseURL}/books`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(bookData)
            });
            
            return await this.handleResponse(response);
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    async updateBook(id, bookData) {
        try {
            const response = await fetch(`${this.baseURL}/books/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(bookData)
            });
            
            return await this.handleResponse(response);
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    async deleteBook(id) {
        try {
            const response = await fetch(`${this.baseURL}/books/${id}`, {
                method: 'DELETE'
            });
            
            return await this.handleResponse(response);
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    async getStats() {
        try {
            const response = await fetch(`${this.baseURL}/stats`);
            const data = await this.handleResponse(response);
            return data.data;
        } catch (error) {
            return {
                totalBooks: 0,
                uniqueAuthors: 0,
                oldestYear: 0,
                newestYear: 0
            };
        }
    }
};