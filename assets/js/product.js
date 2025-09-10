//Category

let cateItem = document.querySelectorAll('.category-item');
cateItem.forEach(item => {
  item.addEventListener('click', (e)=>{
    e.preventDefault();
    cateItem.forEach(el => el.classList.remove('category-item--active'));

    item.classList.add('category-item--active');
  })
})

// Home filter

let filBut = document.querySelectorAll('.btn-filter');
filBut.forEach(item =>{
    item.addEventListener('click',(e)=>{
        filBut.forEach(el=>el.classList.remove('btn-filter--active'));
        item.classList.add('btn-filter--active');
    })
})

