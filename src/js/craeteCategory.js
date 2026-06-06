import { fetchApi } from "./fetchApi.js";
import { API_CATEGORIES } from "./const.js";

const expBtn = document.querySelector('#btn-expense');
const incBtn = document.querySelector('#btn-income');
const formCreate = document.querySelector('#formCreate');
const inputCategory = document.querySelector('#category-name');


const urlParams = new URLSearchParams(window.location.search);
const categoryId = urlParams.get('id');
const isEditMode = !!categoryId; // trả về true nếu đang ở chế độ Sửa, false nếu Thêm mới

let formData = {
  type: "expense",
  name: ""
};


const setActiveTab = (activeTab, inactiveTab) => {
  const activeClasses = ['bg-white', 'shadow-sm', 'text-primary'];
  const inactiveClasses = ['text-on-surface-variant', 'hover:text-on-surface'];

  activeTab.classList.add(...activeClasses);
  activeTab.classList.remove(...inactiveClasses);

  inactiveTab.classList.remove(...activeClasses);
  inactiveTab.classList.add(...inactiveClasses);
};


if (expBtn && incBtn) {
  expBtn.addEventListener('click', () => {
    formData.type = 'expense';
    setActiveTab(expBtn, incBtn);
  });

  incBtn.addEventListener('click', () => {
    formData.type = 'income';
    setActiveTab(incBtn, expBtn);
  });
}

// Nút Quay lại
document.querySelector('#back').addEventListener('click', () => {
  window.history.back();
});


if (isEditMode) {
  fetchApi(`${API_CATEGORIES}/${categoryId}`)
    .then(category => {
      formData.type = category.type;
      formData.name = category.name;

      if (inputCategory) {
        inputCategory.value = category.name;
      }

      if (expBtn && incBtn) {
        if (category.type === 'expense') {
          setActiveTab(expBtn, incBtn);
        } else {
          setActiveTab(incBtn, expBtn);
        }
      }
    })
    .catch(error => {
      console.error("Lỗi khi lấy dữ liệu danh mục cũ:", error);
      alert("Không tìm thấy danh mục cần sửa!");
    });
}


if (formCreate) {

  formCreate.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (inputCategory) {
      formData.name = inputCategory.value.trim();
    }

    if (!formData.name) {
      alert("Vui lòng nhập tên danh mục!");
      return;
    }

    try {

      const apiTarget = isEditMode ? `${API_CATEGORIES}/${categoryId}` : API_CATEGORIES;
      const methodTarget = isEditMode ? "PATCH" : "POST";

      await fetchApi(apiTarget, {
        method: methodTarget,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData),
      });


      if (isEditMode) {
        window.location.href = "./category.html";
        alert('Cập nhật danh mục thành công!');
      } else {
        window.location.href = "./category.html"
        alert('Thêm danh mục mới thành công!');
      }



    } catch (error) {
      console.error("Lỗi khi lưu danh mục:", error);
      alert("Thực hiện thất bại, vui lòng thử lại.");
    }
  });
}