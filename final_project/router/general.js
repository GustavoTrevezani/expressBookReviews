const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();
const axios = require('axios');
const BASE_URL = "http://localhost:5000";


public_users.post("/register", (req, res) => {
    const { username, password } = req.body;
  
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }
  
    const exists = users.some((user) => user.username === username);
    if (exists) {
      return res.status(409).json({ message: "User already exists" });
    }
  
    users.push({ username, password });
    return res.status(200).json({ message: "User successfully registered. Now you can login" });
  });

// Get the book list available in the shop
public_users.get('/',function (req, res) {

  return res.status(200).send(JSON.stringify(books, null, 4));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
    const isbn = req.params.isbn;
    if (books[isbn]) {
      return res.status(200).send(JSON.stringify(books[isbn], null, 4));
    }
    return res.status(404).json({ message: "Book not found" });
  });
  
// Get book details based on author
public_users.get('/author/:author', function (req, res) {
    const author = req.params.author.toLowerCase();
    const result = Object.keys(books)
      .filter((key) => books[key].author.toLowerCase() === author)
      .map((key) => ({ isbn: key, ...books[key] }));
  
    if (result.length > 0) {
      return res.status(200).send(JSON.stringify({ booksbyauthor: result }, null, 4));
    }
    return res.status(404).json({ message: "No books found for this author" });
  });

// Get all books based on title
public_users.get('/title/:title', function (req, res) {
    const title = req.params.title.toLowerCase();
    const result = Object.keys(books)
      .filter((key) => books[key].title.toLowerCase() === title)
      .map((key) => ({ isbn: key, ...books[key] }));
  
    if (result.length > 0) {
      return res.status(200).send(JSON.stringify({ booksbytitle: result }, null, 4));
    }
    return res.status(404).json({ message: "No books found with this title" });
  });

//  Get book review
public_users.get('/review/:isbn', function (req, res) {
    const isbn = req.params.isbn;
    if (books[isbn]) {
      return res.status(200).send(JSON.stringify(books[isbn].reviews, null, 4));
    }
    return res.status(404).json({ message: "Book not found" });
  });

//delete review
public_users.get('/async/books', async (req, res) => {
    try {
      const response = await axios.get(`${BASE_URL}/`);
      return res.status(200).json(response.data);
    } catch (error) {
      return res.status(500).json({ message: "Error fetching the book list" });
    }
  });
  

  //promises
  //all books
  public_users.get('/async/books', async (req, res) => {
    try {
      const response = await axios.get(`${BASE_URL}/`);
      return res.status(200).send(JSON.stringify(response.data, null, 4));
    } catch (error) {
      return res.status(500).json({ message: "Error fetching the book list" });
    }
  });

  // by ISBN
  public_users.get('/async/isbn/:isbn', (req, res) => {
    axios.get(`${BASE_URL}/isbn/${req.params.isbn}`)
      .then((response) => res.status(200).send(JSON.stringify(response.data, null, 4)))
      .catch(() => res.status(404).json({ message: "Book not found" }));
  });
  
  // By autor
public_users.get('/async/author/:author', (req, res) => {
    axios.get(`${BASE_URL}/author/${encodeURIComponent(req.params.author)}`)
      .then((response) => res.status(200).json(response.data))
      .catch(() => res.status(404).json({ message: "No books found for this author" }));
  });
  
  // by tiitle
public_users.get('/async/title/:title', (req, res) => {
    axios.get(`${BASE_URL}/title/${encodeURIComponent(req.params.title)}`)
      .then((response) => res.status(200).json(response.data))
      .catch(() => res.status(404).json({ message: "No books found with this title" }));
  });


module.exports.general = public_users;
