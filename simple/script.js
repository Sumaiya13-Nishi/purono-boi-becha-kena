// Get the saved books, or start with an empty list
let books = JSON.parse(localStorage.getItem("books")) || [];

const form = document.getElementById("form");
const list = document.getElementById("list");
const search = document.getElementById("search");

// Save the list in the browser
function save() {
  localStorage.setItem("books", JSON.stringify(books));
}

// Show the books that match the search
function showBooks() {
  list.innerHTML = "";
  const word = search.value.toLowerCase();

  for (const book of books) {
    const text = (book.title + " " + book.author + " " + book.district).toLowerCase();
    if (!text.includes(word)) continue;

    const card = document.createElement("div");
    card.className = "book";

    const title = document.createElement("h3");
    title.textContent = book.title;

    const info = document.createElement("p");
    info.textContent = book.author + " · Tk " + book.price + " · " + book.district + " · " + book.phone;

    const remove = document.createElement("button");
    remove.textContent = "Sold / Remove";
    remove.onclick = function () {
      books.splice(books.indexOf(book), 1);
      save();
      showBooks();
    };

    card.append(title, info, remove);
    list.append(card);
  }

  if (list.innerHTML === "") {
    list.textContent = "No books found.";
  }
}

// Add a new book when the form is sent
form.onsubmit = function (event) {
  event.preventDefault();

  books.push({
    title: document.getElementById("title").value,
    author: document.getElementById("author").value,
    price: document.getElementById("price").value,
    district: document.getElementById("district").value,
    phone: document.getElementById("phone").value,
  });

  save();
  form.reset();
  showBooks();
};

search.oninput = showBooks;
showBooks();
