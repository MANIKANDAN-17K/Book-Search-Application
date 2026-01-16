const http = require('http');
const url = require('url');

const PORT = 3000;

let books = [
    {id: 1, title: "The Great Gatsby", author: "F. Scott Fitzgerald", year: 1925, description: "A story of decadence and excess in the Jazz Age."},
    {id: 2, title: "To Kill a Mockingbird", author: "Harper Lee", year: 1960, description: "A gripping tale of racial injustice and childhood innocence."},
    {id: 3, title: "1984", author: "George Orwell", year: 1949, description: "A dystopian social science fiction novel and cautionary tale."},
    {id: 4, title: "Pride and Prejudice", author: "Jane Austen", year: 1813, description: "A romantic novel of manners set in Georgian England."},
    {id: 5, title: "The Catcher in the Rye", author: "J.D. Salinger", year: 1951, description: "The experiences of a young man in New York City."},
    {id: 6, title: "Animal Farm", author: "George Orwell", year: 1945, description: "An allegorical novella about Soviet totalitarianism."},
    {id: 7, title: "Brave New World", author: "Aldous Huxley", year: 1932, description: "A futuristic society driven by technological advancement."},
    {id: 8, title: "The Hobbit", author: "J.R.R. Tolkien", year: 1937, description: "A fantasy adventure of Bilbo Baggins."},
    {id: 9, title: "Lord of the Flies", author: "William Golding", year: 1954, description: "British boys stranded on an uninhabited island."},
    {id: 10, title: "Harry Potter and the Philosopher's Stone", author: "J.K. Rowling", year: 1997, description: "A young wizard begins his magical education."}
];

function setCorsHeaders(res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function sendResponse(res, statusCode, data) {
    setCorsHeaders(res);
    res.writeHead(statusCode, {'Content-Type': 'application/json'});
    res.end(JSON.stringify(data));
}

function parseBody(req, callback) {
    let body = '';
    req.on('data', chunk => {
        body += chunk.toString();
    });
    req.on('end', () => {
        try {
            callback(null, JSON.parse(body));
        } catch (error) {
            callback(error, null);
        }
    });
}

function getAllBooks(req, res) {
    sendResponse(res, 200, {
        success: true,
        data: books,
        count: books.length
    });
}

function getBookById(req, res, id) {
    const book = books.find(b => b.id === parseInt(id));
    
    if (book) {
        sendResponse(res, 200, {
            success: true,
            data: book
        });
    } else {
        sendResponse(res, 404, {
            success: false,
            error: 'Book not found'
        });
    }
}

function searchBooks(req, res, parsedUrl) {
    const query = parsedUrl.query.q || '';
    const filter = parsedUrl.query.filter || 'all';
    const searchQuery = query.toLowerCase().trim();

    let results;

    if (!searchQuery) {
        results = books;
    } else {
        switch(filter) {
            case 'title':
                results = books.filter(book => 
                    book.title.toLowerCase().includes(searchQuery)
                );
                break;
            
            case 'author':
                results = books.filter(book => 
                    book.author.toLowerCase().includes(searchQuery)
                );
                break;
            
            default:
                results = books.filter(book =>
                    book.title.toLowerCase().includes(searchQuery) ||
                    book.author.toLowerCase().includes(searchQuery) ||
                    book.description.toLowerCase().includes(searchQuery)
                );
        }
    }

    sendResponse(res, 200, {
        success: true,
        data: results,
        count: results.length,
        query: query,
        filter: filter
    });
}

function createBook(req, res) {
    parseBody(req, (error, body) => {
        if (error) {
            sendResponse(res, 400, {
                success: false,
                error: 'Invalid JSON'
            });
            return;
        }

        if (!body.title || !body.author || !body.year) {
            sendResponse(res, 400, {
                success: false,
                error: 'Title, author, and year are required'
            });
            return;
        }

        const newBook = {
            id: Math.max(...books.map(b => b.id), 0) + 1,
            title: body.title,
            author: body.author,
            year: parseInt(body.year),
            description: body.description || ''
        };

        books.push(newBook);

        sendResponse(res, 201, {
            success: true,
            data: newBook,
            message: 'Book created successfully'
        });
    });
}

function updateBook(req, res, id) {
    parseBody(req, (error, body) => {
        if (error) {
            sendResponse(res, 400, {
                success: false,
                error: 'Invalid JSON'
            });
            return;
        }

        const index = books.findIndex(b => b.id === parseInt(id));

        if (index === -1) {
            sendResponse(res, 404, {
                success: false,
                error: 'Book not found'
            });
            return;
        }

        books[index] = {
            ...books[index],
            ...body,
            id: parseInt(id)
        };

        sendResponse(res, 200, {
            success: true,
            data: books[index],
            message: 'Book updated successfully'
        });
    });
}

function deleteBook(req, res, id) {
    const index = books.findIndex(b => b.id === parseInt(id));

    if (index === -1) {
        sendResponse(res, 404, {
            success: false,
            error: 'Book not found'
        });
        return;
    }

    const deletedBook = books.splice(index, 1)[0];

    sendResponse(res, 200, {
        success: true,
        data: deletedBook,
        message: 'Book deleted successfully'
    });
}

function getStats(req, res) {
    const stats = {
        totalBooks: books.length,
        uniqueAuthors: [...new Set(books.map(b => b.author))].length,
        oldestYear: Math.min(...books.map(b => b.year)),
        newestYear: Math.max(...books.map(b => b.year)),
        averageYear: Math.floor(books.reduce((sum, b) => sum + b.year, 0) / books.length)
    };

    sendResponse(res, 200, {
        success: true,
        data: stats
    });
}

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    const method = req.method;

    console.log(`${method} ${pathname}`);

    if (method === 'OPTIONS') {
        setCorsHeaders(res);
        res.writeHead(204);
        res.end();
        return;
    }

    if (pathname === '/api/books' && method === 'GET') {
        if (parsedUrl.query.q !== undefined) {
            searchBooks(req, res, parsedUrl);
        } else {
            getAllBooks(req, res);
        }
    }
    else if (pathname.match(/^\/api\/books\/\d+$/) && method === 'GET') {
        const id = pathname.split('/')[3];
        getBookById(req, res, id);
    }
    else if (pathname === '/api/books' && method === 'POST') {
        createBook(req, res);
    }
    else if (pathname.match(/^\/api\/books\/\d+$/) && method === 'PUT') {
        const id = pathname.split('/')[3];
        updateBook(req, res, id);
    }
    else if (pathname.match(/^\/api\/books\/\d+$/) && method === 'DELETE') {
        const id = pathname.split('/')[3];
        deleteBook(req, res, id);
    }
    else if (pathname === '/api/stats' && method === 'GET') {
        getStats(req, res);
    }
    else {
        sendResponse(res, 404, {
            success: false,
            error: 'Endpoint not found'
        });
    }
});

server.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════╗
║   📚 Book Search API Server Running   ║
╚════════════════════════════════════════╝

Server: http://localhost:${PORT}
API Base: http://localhost:${PORT}/api

Available Endpoints:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
GET    /api/books           - Get all books
GET    /api/books/:id       - Get book by ID
GET    /api/books?q=query   - Search books
       &filter=all|title|author
POST   /api/books           - Create new book
PUT    /api/books/:id       - Update book
DELETE /api/books/:id       - Delete book
GET    /api/stats           - Get statistics
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Press Ctrl+C to stop the server
    `);
});