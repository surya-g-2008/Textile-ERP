
document.addEventListener("DOMContentLoaded", function () {

    lucide.createIcons();

    const productCards = [...document.querySelectorAll(".product-card")];
    const productGrid = document.getElementById("productGrid");
    const searchInput = document.getElementById("productSearch");
    const sortSelect = document.getElementById("sortProducts");
    const emptyMessage = document.getElementById("emptyMessage");

    let selectedCategory = "All";
    let cart = [];

    // FILTER PRODUCTS
    function filterProducts() {

        const search = searchInput.value.toLowerCase();
        let visibleCount = 0;

        productCards.forEach(card => {

            const name = card.dataset.name.toLowerCase();
            const category = card.dataset.category;

            const matchesSearch = name.includes(search);
            const matchesCategory =
                selectedCategory === "All" ||
                category === selectedCategory;

            const visible = matchesSearch && matchesCategory;

            card.style.display = visible ? "" : "none";

            if (visible) visibleCount++;

        });

        emptyMessage.hidden = visibleCount !== 0;
    }

    // CATEGORY FILTER
    document.querySelectorAll("[data-category]").forEach(button => {

        button.addEventListener("click", function () {

            selectedCategory = this.dataset.category;

            document.querySelectorAll(".category").forEach(item => {
                item.classList.remove("active");
            });

            document.querySelectorAll(".category").forEach(item => {
                if (item.dataset.category === selectedCategory) {
                    item.classList.add("active");
                }
            });

            filterProducts();

            document.getElementById("productsSection")
                .scrollIntoView({ behavior: "smooth" });

        });

    });

    searchInput.addEventListener("input", filterProducts);


    // SORT PRODUCTS
    sortSelect.addEventListener("change", function () {

        const sorted = [...productCards];

        if (this.value === "low") {
            sorted.sort((a, b) =>
                Number(a.dataset.price) - Number(b.dataset.price)
            );
        } else if (this.value === "high") {
            sorted.sort((a, b) =>
                Number(b.dataset.price) - Number(a.dataset.price)
            );
        }

        sorted.forEach(card => productGrid.appendChild(card));

    });


    // ADD TO CART
    document.querySelectorAll(".add-cart").forEach(button => {

        button.addEventListener("click", function () {

            const name = this.dataset.name;
            const price = Number(this.dataset.price);

            const existing = cart.find(item => item.name === name);

            if (existing) {
                existing.quantity++;
            } else {
                cart.push({ name, price, quantity: 1 });
            }

            updateCart();

        });

    });


    // UPDATE CART
    function updateCart() {

        const cartItems = document.getElementById("cartItems");
        const cartCount = document.getElementById("cartCount");
        const cartTotal = document.getElementById("cartTotal");

        cartItems.innerHTML = "";

        let total = 0;
        let count = 0;

        if (cart.length === 0) {
            cartItems.innerHTML =
                '<p class="empty-cart">Your cart is empty.</p>';
        }

        cart.forEach((item, index) => {

            total += item.price * item.quantity;
            count += item.quantity;

            const row = document.createElement("div");
            row.className = "cart-item";

            const details = document.createElement("div");

            const name = document.createElement("strong");
            name.textContent = item.name;

            const price = document.createElement("small");
            price.textContent =
                `₹${item.price} × ${item.quantity}`;

            details.append(name, price);

            const actions = document.createElement("div");

            const remove = document.createElement("button");
            remove.textContent = "−";
            remove.setAttribute("aria-label", "Remove one item");
            remove.addEventListener("click", () => {
                item.quantity--;

                if (item.quantity <= 0) {
                    cart.splice(index, 1);
                }

                updateCart();
            });

            const add = document.createElement("button");
            add.textContent = "+";
            add.setAttribute("aria-label", "Add one item");
            add.addEventListener("click", () => {
                item.quantity++;
                updateCart();
            });

            actions.append(remove, add);
            row.append(details, actions);
            cartItems.appendChild(row);

        });

        cartCount.textContent = count;
        cartTotal.textContent = "₹" + total.toLocaleString("en-IN");
    }


    // OPEN AND CLOSE CART
    const cartDrawer = document.getElementById("cartDrawer");
    const cartOverlay = document.getElementById("cartOverlay");

    function openCart() {
        cartDrawer.classList.add("open");
        cartOverlay.classList.add("show");
    }

    function closeCart() {
        cartDrawer.classList.remove("open");
        cartOverlay.classList.remove("show");
    }

    document.getElementById("cartBtn").addEventListener("click", openCart);
    document.getElementById("closeCart").addEventListener("click", closeCart);
    cartOverlay.addEventListener("click", closeCart);


    // SHOP BUTTONS
    function scrollToProducts() {
        document.getElementById("productsSection")
            .scrollIntoView({ behavior: "smooth" });
    }

    document.getElementById("shopNowBtn")
        .addEventListener("click", scrollToProducts);

    document.getElementById("promoShopBtn")
        .addEventListener("click", scrollToProducts);


    // PROFILE
    document.getElementById("profileBtn").addEventListener("click", function () {
        alert("Customer profile module will be available soon.");
    });


    // CHECKOUT
    document.getElementById("checkoutBtn").addEventListener("click", function () {

        if (cart.length === 0) {
            alert("Your cart is empty.");
            return;
        }

        alert("Cart ready! Checkout and order placement will be connected next.");

    });


    // LOGOUT
    document.getElementById("logoutBtn").addEventListener("click", async function () {

        if (!confirm("Are you sure you want to logout?")) return;

        try {

            const response = await fetch("/api/auth/logout", {
                method: "POST"
            });

            if (response.ok) {
                window.location.href = "/";
            } else {
                alert("Logout failed. Please try again.");
            }

        } catch (error) {
            alert("Unable to connect to server.");
        }

    });

    updateCart();

});
