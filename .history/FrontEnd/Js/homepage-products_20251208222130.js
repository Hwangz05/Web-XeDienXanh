const API_URL = "http://localhost:3000/api/products";

async function loadHomeProducts() {
    try {
        const res = await fetch(API_URL);
        const products = await res.json();

        const motorbikeList = document.getElementById("motorbike-list");
        const bicycleList = document.getElementById("bicycle-list");

        if (!motorbikeList || !bicycleList) {
            console.error("❌ Không tìm thấy div sản phẩm trên homepage!");
            return;
        }

        motorbikeList.innerHTML = "";
        bicycleList.innerHTML = "";

        products.forEach(product => {
            const html = `
        <div class="col l-3 m-6 c-12">
          <a href="#" class="home__product-items">
            <div class="home__product-item">
              <div class="home__product-item-img">
                <img src="${product.image}" 
                     alt="${product.name}" 
                     class="home__product-item-link">
              </div>
              <h4 class="home__product-item-name">${product.name}</h4>
              <div class="home__product-item-price">
                ${Number(product.price).toLocaleString("vi-VN")}đ
              </div>
            </div>
          </a>
        </div>
      `;

            // ✅ PHÂN LOẠI ĐÚNG
            if (product.category_id == 1) {
                motorbikeList.innerHTML += html;
            } else if (product.category_id == 2) {
                bicycleList.innerHTML += html;
            }
        });

    } catch (error) {
        console.error("❌ Lỗi load sản phẩm homepage:", error);
    }
}

document.addEventListener("DOMContentLoaded", loadHomeProducts);
