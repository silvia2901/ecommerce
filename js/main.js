const API_URL = 'https://dummyjson.com/products';

const cardsContainer = document.getElementById('contenedor-productos');
const cartSidebar = document.getElementById('cart-sidebar');
const openCartBtn = document.getElementById('open-cart-btn');
const closeCartBtn = document.getElementById('close-cart-btn');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartCountSpan = document.getElementById('cart-count');
const cartTotalSpan = document.getElementById('cart-total');

const CART_STORAGE_KEY = 'shopping_cart';
let cart = getCartFromStorage(); // Carga el carrito guardado (o un array vacío si no hay nada)

// Event Listeners
openCartBtn.addEventListener("click", () => {
  cartSidebar.classList.toggle("open");
});

// El botón de cerrar se asegura de que esté cerrado
closeCartBtn.addEventListener("click", () => {
  cartSidebar.classList.remove("open");
});


if (cardsContainer) {
    
    cardsContainer.addEventListener("click", (event) => {

            if (event.target.classList.contains("add-to-cart-btn")) {
                const productId = parseInt(event.target.dataset.id);
                addItemToCart(productId);
            }

    });    
    
}

const checkoutBtn = document.getElementById("checkout-btn");

checkoutBtn.addEventListener("click", () => {
  completePurchase();
});

fetchProducts();
updateCartUI();


let allProducts = [];

async function fetchProducts() {
  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`Error en la solicitud: ${response.status}`);
    }

    const data = await response.json();
    const products = data.products; 
    allProducts = data.products; 
    
    mostrarProductos(products); 

  } catch (error) {
    console.error('Hubo un problema con la operación fetch:', error);
    //cardsContainer.innerHTML = '<h2>No se pudieron cargar los productos.</h2>';
  }
}

function mostrarProductos(products) {

    if (cardsContainer) {

        products.forEach(product => {
            // 1. Crear el elemento de la tarjeta (card)
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <img src="${product.thumbnail}" alt="${product.title}" class="product-image">
                <div class="card-cuerpo">
                    <h3 class="card-titulo">${product.title}</h3>
                    <p class="card-texto">${product.description.substring(0, 50)}...</p>
                    <p class="price">$${product.price.toFixed(2)}</p>

                    <a href="javascript:addItemToCart(${product.id})"class="card-boton">Agregar al Carrito</a>
                </div>
            `;
            
            // 2. Agregar la tarjeta al contenedor principal
            cardsContainer.appendChild(card);
        });

    }
}



// Carrito


// Función principal para agregar un ítem
function addItemToCart(productId) {

    const product = allProducts.find(p => p.id === productId);

    if (product) {

        const cartItem = cart.find(item => item.id === productId);

        if (cartItem) {

            cartItem.quantity += 1;
        } else {

            cart.push({
                id: product.id,
                title: product.title,
                price: product.price,
                quantity: 1,
            });
        }

        saveCartToStorage();

        // Actualizar el carrito
        updateCartUI();

        Toastify({
                    // Texto principal del toast
                    text: "¡Producto agregado al carrito con éxito!",
                    
                    // Posición donde aparecerá el toast
                    gravity: "bottom", // Puede ser 'top' o 'bottom'
                    position: "right", // Puede ser 'left', 'center', o 'right'
                    
                    // Duración en milisegundos (3000ms = 3 segundos)
                    duration: 3000, 
                    
                    // Fondo personalizado (útil para indicar éxito, error, etc.)
                    backgroundColor: "linear-gradient(to right, #0600b0ff, #0600b0ff)",
                    
                    // Mostrará el ícono de cerrar (X)
                    close: true,
                    
                    // Callback que se ejecuta cuando el toast desaparece
                    callback: function () {
                        console.log("Notificación cerrada.");
                    }
                    
        }).showToast(); // 2. Mostrar el toast
    }
}

function updateCartUI() {

    cartItemsContainer.innerHTML = '';
    
    let total = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p>El carrito está vacío.</p>';
        cartCountSpan.textContent = '0';
        cartTotalSpan.textContent = '0.00';
        return;
    }

    cart.forEach(item => {

        const itemSubtotal = item.price * item.quantity;
        total += itemSubtotal;

        const itemElement = document.createElement('div');
        itemElement.className = 'cart-item';
        itemElement.innerHTML = `
            <div class="cart-item-info">
                <p><strong>${item.title}</strong></p>
                <p>Precio: $${item.price.toFixed(2)}</p>
            </div>
            <div class="cart-item-controls">
                
                <input 
                    type="number" 
                    min="1" 
                    value="${item.quantity}" 
                    data-id="${item.id}"
                    class="item-quantity-input"
                    onchange="updateItemQuantity(${item.id}, this.value)"
                >
                
                <p class="cart-item-subtotal">Total: $${itemSubtotal.toFixed(
                  2
                )}</p>

                <button 
                    class="remove-item-btn" 
                    data-id="${item.id}"
                    onclick="removeItemFromCart(${item.id})"
                >
                    &times; Eliminar
                </button>
            </div>
            `;
        cartItemsContainer.appendChild(itemElement);
    });

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountSpan.textContent = totalItems;

    cartTotalSpan.textContent = total.toFixed(2);
}

function getCartFromStorage() {

    const cartJson = localStorage.getItem(CART_STORAGE_KEY);
    return cartJson ? JSON.parse(cartJson) : [];
}

function saveCartToStorage() {
    const cartJson = JSON.stringify(cart);
    localStorage.setItem(CART_STORAGE_KEY, cartJson);
}

function removeItemFromCart(productId) {

  const initialLength = cart.length;
  cart = cart.filter((item) => item.id !== productId);

  if (cart.length < initialLength) {
    saveCartToStorage();
    updateCartUI();
    Toastify({
      text: "Producto eliminado del carrito.",
      gravity: "bottom",
      position: "right",
      duration: 3000,
      backgroundColor: "linear-gradient(to right, #dc3545, #b02a37)", // Rojo
      close: true,
    }).showToast();
  }
}

function updateItemQuantity(productId, newQuantity) {

  let quantity = parseInt(newQuantity);
  if (isNaN(quantity) || quantity < 1) {
    updateCartUI();
    return;
  }

  const cartItem = cart.find((item) => item.id === productId);

  if (cartItem) {
    cartItem.quantity = quantity;

    saveCartToStorage();
    updateCartUI(); 
  }
}

function completePurchase() {

    if (cart.length === 0) {
        Toastify({
        text: "El carrito está vacío. Agrega productos para finalizar la compra.",
        gravity: "bottom",
        position: "right",
        duration: 3000,
        backgroundColor: "linear-gradient(to right, #ffc107, #e0a800)",
        close: true,
        }).showToast();
        return;
    }

    Toastify({
        text: "¡Gracias por tu compra! Tu pedido ha sido procesado.",
        gravity: "bottom", 
        position: "center",
        duration: 5000, 
        backgroundColor: "linear-gradient(to right, #28a745, #1e7e34)", 
        close: true,

        callback: function () {

        cart = [];
        saveCartToStorage();
        updateCartUI();
        cartSidebar.classList.remove("open");
        },
    }).showToast();
}