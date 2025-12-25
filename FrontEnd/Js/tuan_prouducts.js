// Thumbnail image switching
document.querySelectorAll(".thumbnail").forEach((thumb) => {
  thumb.addEventListener("click", function () {
    document
      .querySelectorAll(".thumbnail")
      .forEach((t) => t.classList.remove("active"));
    this.classList.add("active");
    document.querySelector(".main-image img").src = this.src;
  });
});

// Color button selection
document.querySelectorAll(".color-btn").forEach((btn) => {
  btn.addEventListener("click", function () {
    document
      .querySelectorAll(".color-btn")
      .forEach((b) => b.classList.remove("active"));
    this.classList.add("active");
  });
});

// Quantity control
document.querySelector(".qty-btn.minus").addEventListener("click", function () {
  const input = document.querySelector(".qty-input");
  if (input.value > 1) {
    input.value--;
  }
});

document.querySelector(".qty-btn.plus").addEventListener("click", function () {
  const input = document.querySelector(".qty-input");
  input.value++;
});

// Quantity input validation
document.querySelector(".qty-input").addEventListener("change", function () {
  if (this.value < 1) {
    this.value = 1;
  }
  if (!Number.isInteger(Number(this.value))) {
    this.value = 1;
  }
});

// Add to cart notification
document.querySelector(".btn-cart").addEventListener("click", function () {
  const quantity = document.querySelector(".qty-input").value;
  alert(`Đã thêm ${quantity} sản phẩm vào giỏ hàng!`);
});

// Buy now notification
document.querySelector(".btn-buy").addEventListener("click", function () {
  const quantity = document.querySelector(".qty-input").value;
  alert(`Đặt hàng ${quantity} sản phẩm. Tiếp tục đến thanh toán...`);
});
