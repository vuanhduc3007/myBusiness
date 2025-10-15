const Product = require('../models/productModel');

exports.getIndex = (req, res) => {
  res.render('index', { title: 'Trang chủ' });
};

exports.getProducts = (req, res) => {
  Product.getAll((products) => {
    res.render('products', { title: 'Sản phẩm', products });
  });
};
