
// ========================================
// THE DAILY BREW - WEBSITE JAVASCRIPT
// ========================================

document.addEventListener("DOMContentLoaded", function () {

    // ========================================
    // MOBILE NAVIGATION
    // ========================================

    const menuToggle = document.querySelector(".nav-toggle");
    const mainNav = document.querySelector(".main-nav");

    if (menuToggle && mainNav) {

        menuToggle.addEventListener("click", function () {

            mainNav.classList.toggle("active");

            const isOpen = mainNav.classList.contains("active");

            menuToggle.textContent = isOpen ? "✕" : "☰";

            menuToggle.setAttribute("aria-expanded", isOpen);

            menuToggle.setAttribute(
                "aria-label",
                isOpen ? "Close navigation" : "Open navigation"
            );

        });

        mainNav.querySelectorAll("a").forEach(function (link) {

            link.addEventListener("click", function () {

                mainNav.classList.remove("active");

                menuToggle.textContent = "☰";

                menuToggle.setAttribute("aria-expanded", "false");

                menuToggle.setAttribute("aria-label", "Open navigation");

            });

        });

    }


    // ========================================
    // CONTACT FORM - SEND EMAIL
    // ========================================

    const contactForm = document.getElementById("contactForm");
    const formMessage = document.getElementById("formMessage");

    if (contactForm && formMessage) {

        contactForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const name = document.getElementById("name").value.trim();
            const email = document.getElementById("email").value.trim();
            const subject = document.getElementById("subject").value.trim();
            const message = document.getElementById("message").value.trim();

            if (!name || !email || !subject || !message) {

                formMessage.textContent = "Please complete all fields.";

                return;

            }

            const submitButton = contactForm.querySelector(
                'button[type="submit"]'
            );

            submitButton.disabled = true;
            submitButton.textContent = "Sending...";

            formMessage.textContent = "";

            try {

                const response = await fetch("/send-message", {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        name: name,
                        email: email,
                        subject: subject,
                        message: message
                    })

                });

                const result = await response.json();

                if (!response.ok) {

                    throw new Error(
                        result.message || "Message could not be sent."
                    );

                }

                formMessage.textContent = result.message;

                contactForm.reset();

            } catch (error) {

                console.error("Contact form error:", error);

                formMessage.textContent =
                    error.message || "Something went wrong. Please try again.";

            } finally {

                submitButton.disabled = false;
                submitButton.textContent = "Send Message";

            }

        });

    }


    // ========================================
    // SHOPPING CART
    // ========================================

    const cartItemsContainer = document.getElementById("cartItems");
    const cartCount = document.getElementById("cartCount");
    const cartTotal = document.getElementById("cartTotal");
    const clearCartButton = document.getElementById("clearCart");
    const checkoutButton = document.getElementById("checkoutButton");

    let cart = [];

    // Add items to cart

    document.querySelectorAll(".add-to-cart").forEach(function (button) {

        button.addEventListener("click", function () {

            const name = button.dataset.name;
            const price = Number(button.dataset.price);

            if (!name || !Number.isFinite(price) || price < 0) {
                return;
            }

            const existingItem = cart.find(function (item) {
                return item.name === name;
            });

            if (existingItem) {

                existingItem.quantity++;

            } else {

                cart.push({
                    name: name,
                    price: price,
                    quantity: 1
                });

            }

            updateCart();

            const originalText = button.textContent;

            button.textContent = "Added!";

            button.disabled = true;

            setTimeout(function () {
                button.textContent = originalText;
                button.disabled = false;
            }, 700);

        });

    });


    // Display shopping cart

    function updateCart() {

        if (!cartItemsContainer) {
            return;
        }

        cartItemsContainer.replaceChildren();

        let total = 0;
        let totalQuantity = 0;

        if (cart.length === 0) {

            const emptyMessage = document.createElement("p");

            emptyMessage.className = "empty-cart";
            emptyMessage.textContent =
                "Your cart is empty. Add something delicious!";

            cartItemsContainer.appendChild(emptyMessage);

        }

        cart.forEach(function (item, index) {

            const itemTotal = item.price * item.quantity;

            total += itemTotal;
            totalQuantity += item.quantity;

            const cartRow = document.createElement("div");

            cartRow.className = "cart-item";

            const details = document.createElement("div");
            details.className = "cart-item-details";

            const itemName = document.createElement("h4");
            itemName.textContent = item.name;

            const itemPrice = document.createElement("p");
            itemPrice.textContent =
                "$" + item.price.toFixed(2) + " each";

            details.appendChild(itemName);
            details.appendChild(itemPrice);


            const quantityControls = document.createElement("div");

            quantityControls.className = "quantity-controls";

            const decreaseButton = document.createElement("button");

            decreaseButton.type = "button";
            decreaseButton.textContent = "−";
            decreaseButton.setAttribute("aria-label", "Decrease quantity");

            decreaseButton.addEventListener("click", function () {

                changeQuantity(index, -1);

            });


            const quantity = document.createElement("span");

            quantity.textContent = item.quantity;


            const increaseButton = document.createElement("button");

            increaseButton.type = "button";
            increaseButton.textContent = "+";
            increaseButton.setAttribute("aria-label", "Increase quantity");

            increaseButton.addEventListener("click", function () {

                changeQuantity(index, 1);

            });


            quantityControls.appendChild(decreaseButton);
            quantityControls.appendChild(quantity);
            quantityControls.appendChild(increaseButton);


            const subtotal = document.createElement("strong");

            subtotal.className = "cart-item-subtotal";

            subtotal.textContent = "$" + itemTotal.toFixed(2);


            cartRow.appendChild(details);
            cartRow.appendChild(quantityControls);
            cartRow.appendChild(subtotal);

            cartItemsContainer.appendChild(cartRow);

        });


        if (cartCount) {
            cartCount.textContent = totalQuantity;
        }

        if (cartTotal) {
            cartTotal.textContent = "$" + total.toFixed(2);
        }

        if (checkoutButton) {
            checkoutButton.disabled = cart.length === 0;
        }

    }


    // Increase or decrease quantity

    function changeQuantity(index, amount) {

        if (!cart[index]) {
            return;
        }

        cart[index].quantity += amount;

        if (cart[index].quantity <= 0) {

            cart.splice(index, 1);

        }

        updateCart();

    }


    // Clear shopping cart

    if (clearCartButton) {

        clearCartButton.addEventListener("click", function () {

            cart = [];

            updateCart();

        });

    }


    // ========================================
    // CHECKOUT THROUGH WHATSAPP
    // ========================================

    if (checkoutButton) {

        checkoutButton.addEventListener("click", function () {

            if (cart.length === 0) {
                return;
            }

            let total = 0;

            let orderMessage =
                "Hello The Daily Brew! I would like to place an order.\n\n";

            orderMessage += "MY ORDER:\n";

            cart.forEach(function (item) {

                const subtotal = item.price * item.quantity;

                total += subtotal;

                orderMessage +=
                    item.name +
                    " x " + item.quantity +
                    " = $" + subtotal.toFixed(2) +
                    "\n";

            });

            orderMessage +=
                "\nTOTAL: $" + total.toFixed(2);

            orderMessage +=
                "\n\nPlease let me know how to proceed with my order.";

            const whatsappNumber = "27661317694";

            const whatsappURL =
                "https://wa.me/" +
                whatsappNumber +
                "?text=" +
                encodeURIComponent(orderMessage);

            window.open(
                whatsappURL,
                "_blank",
                "noopener,noreferrer"
            );

        });

    }


    // ========================================
    // AUTOMATIC FOOTER YEAR
    // ========================================

    document.querySelectorAll("[data-year]").forEach(function (element) {

        element.textContent = new Date().getFullYear();

    });


    // Initialise cart

    updateCart();

});
