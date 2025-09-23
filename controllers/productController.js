// Chưa dùng DB, render giao diện tĩnh
exports.getIndex = (req, res) => {
    res.render('index');  // views/index.ejs
};

exports.getProducts = (req, res) => {
    res.render('products'); // views/products.ejs
};
