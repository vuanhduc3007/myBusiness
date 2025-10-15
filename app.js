const express = require('express');
const path = require('path');
const app = express();
const productRoutes =  require('./routes/productRoutes');

// set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// cho phép load file tĩnh
app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.use('/', productRoutes);

// routes
app.get('/', (req, res) => {
    res.render('index');
});

app.get('/products', (req, res) => {
    res.render('products');
});

const port = 3000;
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
