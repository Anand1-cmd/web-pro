const express = require("express");
const path = require("path");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;


app.use(cors({
    origin: "https://anand1-cmd.github.io",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});


let posts = [
    {
        id: 1,
        title: "First Post",
        body: "Hello World"
    },
    {
        id: 2,
        title: "Learning Express",
        body: "Week 15 Web Programming"
    }
];

let users = [
    {
        id: 1,
        name: "Anand",
        email: "anand@example.com"
    }
];

app.get("/time", (req, res) => {
    res.json({
        currentTime: new Date().toISOString(),
        message: "Current server time"
    });
});

app.get("/data", (req, res) => {
    res.json({
        name: "Anand",
        course: "Web Programming",
        week: 15,
        topic: "Node.js and Express"
    });
});

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "OK",
        message: "Server is healthy",
        uptime: process.uptime()
    });
});

app.get("/api/posts", (req, res) => {
    res.json(posts);
});


app.get("/api/posts/:id", (req, res) => {
    const id = parseInt(req.params.id);

    const post = posts.find(p => p.id === id);

    if (!post) {
        return res.status(404).json({
            error: "Post not found"
        });
    }

    res.json(post);
});


app.post("/api/posts", (req, res) => {
    const { title, body } = req.body;

    if (!title) {
        return res.status(400).json({
            error: "Title is required"
        });
    }

    const newPost = {
        id: Date.now(),
        title,
        body: body || ""
    };

    posts.push(newPost);

    res.status(201).json(newPost);
});

app.put("/api/posts/:id", (req, res) => {
    const id = parseInt(req.params.id);

    const index = posts.findIndex(p => p.id === id);

    if (index === -1) {
        return res.status(404).json({
            error: "Post not found"
        });
    }

    posts[index] = {
        ...posts[index],
        ...req.body,
        id
    };

    res.json(posts[index]);
});

app.delete("/api/posts/:id", (req, res) => {
    const id = parseInt(req.params.id);

    const before = posts.length;

    posts = posts.filter(p => p.id !== id);

    if (posts.length === before) {
        return res.status(404).json({
            error: "Post not found"
        });
    }

    res.status(204).send();
});

app.get("/api/users/:id", (req, res) => {
    const id = parseInt(req.params.id);

    const user = users.find(u => u.id === id);

    if (!user) {
        return res.status(404).json({
            error: "User not found"
        });
    }

    res.json(user);
});

app.get("/api/search", (req, res) => {
    const {
        page = 1,
        limit = 10,
        sort = "id"
    } = req.query;

    const pageNumber = Math.max(1, parseInt(page) || 1);
    const limitNumber = Math.min(100, Math.max(1, parseInt(limit) || 10));

    const sortedPosts = [...posts].sort((a, b) => {
        if (sort === "title") {
            return a.title.localeCompare(b.title);
        }

        return a.id - b.id;
    });

    const start = (pageNumber - 1) * limitNumber;

    res.json({
        page: pageNumber,
        limit: limitNumber,
        sort,
        total: posts.length,
        results: sortedPosts.slice(start, start + limitNumber)
    });
});



app.post("/api/users", (req, res) => {
    const { name, email } = req.body;

    if (!name || !email) {
        return res.status(400).json({
            error: "name and email are required"
        });
    }

    const newUser = {
        id: Date.now(),
        name,
        email
    };

    users.push(newUser);

    res.status(201).json(newUser);
});


function requireAuth(req, res, next) {
    const token = req.headers["authorization"];

    if (!token) {
        return res.status(401).json({
            error: "Unauthorized",
            message: "Authorization token required"
        });
    }

    if (token !== "Bearer demo-token") {
        return res.status(403).json({
            error: "Forbidden",
            message: "Invalid authorization token"
        });
    }

    next();
}

app.get("/api/admin", requireAuth, (req, res) => {
    res.json({
        message: "Welcome to the admin area",
        secret: "You successfully accessed protected data"
    });
});


app.use((req, res) => {
    res.status(404).json({
        error: "404 - Route Not Found",
        message: `No route found for ${req.method} ${req.originalUrl}`
    });
});

app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log("WEEK 15 EXPRESS SERVER");
    console.log("--------------------------------");
    console.log(`Server running on port ${PORT}`);
    console.log("--------------------------------");
});
