import { fetchApi } from "./fetchApi.js";
import { API_CATEGORIES, API_TRANSACTIONS } from "./const.js";




const form = document.querySelector("#formTransaction");
const pageTitle = document.querySelector("#pageTitle");
const btnSubmit = document.querySelector("#btnSubmit");


const typeExpense = document.querySelector("#typeExpense");
const typeIncome = document.querySelector("#typeIncome");
const amountInput = document.querySelector("#transactionAmount");
const categorySelect = document.querySelector("#categorySelect");
const categoryLabel = document.querySelector("#categoryLabel");

const titleTextarea = document.querySelector("#transactionTitle");

//lay id user tu local storage
const storageUser = JSON.parse(localStorage.getItem("user"));
const currentUserId = storageUser ? storageUser.id : null;


let formData = {
  userId: currentUserId,
  title: "",
  amount: 0,
  type: "expense",
  categoryId: null,
  date: ""
};

//hiệu ứng cho nút 
const setTypeActive = (activeBtn, inactiveBtn) => {
  const activeClasses = ['bg-primary-container', 'text-on-primary-container', 'shadow-sm'];
  const inactiveClasses = ['text-on-surface-variant', 'hover:bg-surface-variant'];

  activeBtn.classList.add(...activeClasses);
  activeBtn.classList.remove(...inactiveClasses);

  inactiveBtn.classList.remove(...activeClasses);
  inactiveBtn.classList.add(...inactiveClasses);
};

// Lắng nghe sự kiện click chọn Loại giao dịch
typeExpense.addEventListener("click", () => {
  formData.type = "expense";
  setTypeActive(typeExpense, typeIncome);
});

typeIncome.addEventListener("click", () => {
  formData.type = "income";
  setTypeActive(typeIncome, typeExpense);
});

// quay lại trang trước
document.querySelector("#btnBack").addEventListener("click", () => {
  window.history.back();
});

//tải dữ liệu lên select 
const initPage = async () => {
  try {
    // Tải danh sách Hạng mục (Categories) đổ vào thẻ select
    const categories = await fetchApi(API_CATEGORIES);
    categorySelect.innerHTML = `<option value="" disabled selected>Chọn hạng mục</option>`;
    categories.forEach(cate => {
      const option = document.createElement("option");
      option.value = cate.id;
      option.textContent = cate.name;
      categorySelect.appendChild(option);
    });

  } catch (error) {
    console.error("Lỗi khởi tạo dữ liệu form:", error);
  }
};

// lấy ra id của category với danh mục của nó
categorySelect.addEventListener("change", (e) => {
  formData.categoryId = parseInt(e.target.value);
  categoryLabel.textContent = categorySelect.options[categorySelect.selectedIndex].text;
});

//xu lý sự kiện nộp form
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentUserId) {
    alert("Không tìm thấy thông tin người dùng đăng nhập! Vui lòng kiểm tra lại hệ thống.");
    return;
  }

  formData.title = titleTextarea.value.trim();
  formData.amount = parseFloat(amountInput.value) || 0;
  formData.date = new Date().toISOString().split('T')[0];

  // validate dữ liệu trước khi gửi
  if (!formData.title) {
    alert("Vui lòng nhập mô tả / ghi chú giao dịch!");
    return;
  }
  if (formData.amount <= 0) {
    alert("Số tiền giao dịch phải lớn hơn 0 đ!");
    return;
  }
  if (!formData.categoryId) {
    alert("Vui lòng chọn một hạng mục!");
    return;
  }

  try {
    await fetchApi(API_TRANSACTIONS, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(formData)
    });
    window.location.href = "./transaction.html";
    alert("Thêm giao dịch mới thành công!");


  } catch (error) {
    console.error("Lỗi trong quá trình lưu dữ liệu:", error);
    alert("Lưu dữ liệu thất bại, vui lòng thử lại.");
  }
});


initPage();