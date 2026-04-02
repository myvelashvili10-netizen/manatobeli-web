const express = require('express');
const app = express();
const path = require('path');
const port = 3000;

app.use(express.static('public'));

const books = [
    { id: 1, title: "Classic Moon", price: 100, genre: "Minimalist", img: "images/calendar 1.jpg", description: "თქვენი პირადი მთვარე." },
    { id: 2, title: "Dark Side", price: 100, genre: "Cosmic", img: "images/calendar 2.jpg", description: "კოსმოსური დიზაინი." },
    { id: 3, title: "Golden Glow", price: 100, genre: "Luxury", img: "images/calendar 3.jpg", description: "ოქროსფერი მთვარე." }
];

app.get('/api/books', (req, res) => {
    res.json(books);
});

app.get('/api/books/:id', (req, res) => {
    const book = books.find(b => b.id === parseInt(req.params.id));
    res.json(book);
});

app.listen(port, () => {
    console.log(`სერვერი ჩაირთო! გახსენი ბრაუზერში: http://localhost:${port}`);
});
app.use(express.json());

let orders = [];

app.post('/api/orders', (req, res) => {
    const newOrder = req.body;
    console.log("ახალი შეკვეთა მოვიდა!", newOrder);
    
    orders.push({ id: orders.length + 1, ...newOrder });
    
    res.status(201).json({ message: "შეკვეთა წარმატებით გაფორმდა" });
});