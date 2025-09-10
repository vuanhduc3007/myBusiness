// HEAD SEARCH 
const input = document.querySelector(".header__search-input");
const historyList = document.querySelector(".header__search-history-list");
const historyBox = document.querySelector(".header__search-history");

let history = JSON.parse(localStorage.getItem("searchHistory")) || [];

function renderHistory() {
  if (history.length === 0) {
    historyBox.style.display = "none"; 
    return;
  }

  historyBox.style.display = "block";
  historyList.innerHTML = history
    .map(
      (item, i) => `
      <li class="header__search-history__item" data-index="${i}">
        <a href="#">${item}</a>
      </li>
    `
    )
    .join("");

  historyList.innerHTML += `
    <li class="header__search-history__item clear-btn">
      <button class="clear-history">Xóa lịch sử</button>
    </li>
  `;
}

input.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    const keyword = input.value.trim();
    if (keyword) {
      history.unshift(keyword);
      history = [...new Set(history)]; // loại trùng
      localStorage.setItem("searchHistory", JSON.stringify(history));
      renderHistory();
    }
  }
});

historyList.addEventListener("click", function (e) {
  e.preventDefault();

  const item = e.target.closest(".header__search-history__item");
  if (!item) return;

  if (item.classList.contains("clear-btn")) {
    history = [];
    localStorage.removeItem("searchHistory");
    renderHistory();
    return;
  }

  const text = item.textContent.trim();
  if (text) {
    input.value = text;
  }
});

renderHistory();


// MODAL

const modal = document.querySelector(".modal");
const overlay =  document.querySelector(".modal__overlay");
const loginForm = document.querySelectorAll(".auth-form")[0];
const registerForm = document.querySelectorAll(".auth-form")[1];
const navbarRegister = document.querySelector(".navbar__list-item.navbar__list-item__log-res.navbar__list-item__register.navbar-strong.navbar-separate");
const navbarLogin = document.querySelector(".navbar__list-item.navbar__list-item__log-res.navbar__list-item__login.navbar-strong");
const toRegister = loginForm.querySelector(".auth-form__sbtn");
const toLogin = registerForm.querySelector(".auth-form__sbtn");
const loginBack = loginForm.querySelector(".btn");
const registerBack = registerForm.querySelector(".btn");


navbarRegister.onclick = () => {
  modal.style.display = "flex";
  loginForm.style.display = "none";
  registerForm.style.display = "flex";
}
navbarLogin.onclick = () => {
  modal.style.display = "flex";
  loginForm.style.display = "flex";
  registerForm.style.display = "none";
}
overlay.onclick = () => modal.style.display = "none";

toRegister.onclick = () => {
  loginForm.style.display = "none";
  registerForm.style.display = "flex";
}
toLogin.onclick = () => {
  registerForm.style.display = "none";
  loginForm.style.display = "flex";
}
loginBack.onclick = () => modal.style.display = "none";
registerBack.onclick = () => modal.style.display = "none";

// Certificate Section

let certIndex = 0;
let certSlides = document.querySelectorAll('.cert-slide');
let certDots = document.querySelectorAll('.cert-dot');
let certTimer; 

function showCert(){
  certSlides.forEach(slide=>slide.style.display="none");
  certDots.forEach(dot => dot.classList.remove("active"));
  certIndex++;
  if(certIndex>certSlides.length)certIndex=1;
  certSlides[certIndex - 1].style.display = "block";
  certDots[certIndex - 1].classList.add("active");
  clearTimeout(certTimer);
  certTimer = setTimeout(showCert,3000);
}
showCert();
function currentCertSlide(n){
  certIndex = n-1;
  showCert();
}
