import { fetchApi } from "./fetchApi.js";
import { params } from "./variable.js";
import { API_TRANSACTIONS, API_CATEGORIES } from "./const.js"


const tableBody = document.querySelector("#transactionTableBody");
const searchInput = document.querySelector("#searchTransaction");
const filterDate = document.querySelector("#filterDate");
const filterCategory = document.querySelector("#filterCategory");
const filterType = document.querySelector("#filterType");
const btnReset = document.querySelector("#btnResetFilter");

const prevBtn = document.querySelector("#paginationPrev");
const nextBtn = document.querySelector("#paginationNext");
const listNumberBtn = document.querySelectorAll(".pagination-number");

//lay id tu localStorage

const token = localStorage.getItem("accessToken");
const storageUser = JSON.parse(localStorage.getItem("user"));

// kiểm tra đang nhập
if (!token || !storageUser) {
  alert("Vui lòng đăng nhập để sử dụng tính năng này!");
  window.location.href = "./login.html";
}

const currentUserId = storageUser.id;

// Hàm phụ trợ định dạng ngày thành chuỗi YYYY-MM-DD
const formatDateString = (date) => {
  return date.toISOString().split('T')[0];
};

//ve giao dien transactions
export const drawTransactions = async () => {
  try {

    let query = `_page=${params.page}&_limit=${params.limit}`;
    query += `&_sort=date&_order=desc`;

    query += `&userId=${currentUserId}`;

    // Nhúng các bộ lọc động từ params vào query URL
    if (params.q) query += `&q=${encodeURIComponent(params.q)}`;
    if (params.type) query += `&type=${params.type}`;
    if (params.categoryId) query += `&categoryId=${params.categoryId}`;
    if (params.date_gte) query += `&date_gte=${params.date_gte}`;
    if (params.date_lte) query += `&date_lte=${params.date_lte}`;

    const api = `${API_TRANSACTIONS}?${query}`;

    // Gọi song song dữ liệu giao dịch và danh mục để tối ưu hiệu năng
    const [transactions, categories] = await Promise.all([
      fetchApi(api),
      fetchApi(API_CATEGORIES)
    ]);

    // Trường hợp không tìm thấy dữ liệu phù hợp bộ lọc
    if (transactions.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center py-xl text-on-surface-variant/60">
            Không tìm thấy giao dịch nào phù hợp.
          </td>
        </tr>`;
      return;
    }

    // Tiến hành render giao diện bảng tuần tự từ mảng dữ liệu đã sắp xếp
    let html = transactions.map(item => {
      const cateDetail = categories.find(c => c.id === item.categoryId) || { name: "Chưa phân loại", type: item.type };

      // Định dạng ngày tháng hiển thị trực quan (Ví dụ: 28 thg 05, 2026)
      const formattedDate = new Date(item.date).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });

      const formattedAmount = new Intl.NumberFormat('vi-VN').format(item.amount);
      const isIncome = (item.type === "income");

      return `
        <tr class="transaction-row transition-colors group hover:bg-surface-container-low/40">
          <td class="px-lg py-md text-body-sm whitespace-nowrap">${formattedDate}</td>
          <td class="px-lg py-md">
            <div class="flex flex-col">
              <span class="font-label-md text-on-surface">${item.title}</span>
            </div>
          </td>
          <td class="px-lg py-md">
            <span class="inline-flex items-center gap-xs px-sm py-1 rounded-full ${isIncome ? 'bg-primary-container/20 text-primary' : 'bg-secondary-container text-on-secondary-container'} font-label-sm text-label-sm">
              ${cateDetail.name}
            </span>
          </td>
          <td class="px-lg py-md text-right font-bold ${isIncome ? "text-primary" : "text-error"}">
            ${isIncome ? "+" : "-"} ${formattedAmount} đ
          </td>
          <td class="px-lg py-md text-center">
            <div class="flex items-center justify-center gap-base">
              <button btn-delete data-id="${item.id}" class="p-xs text-on-surface-variant hover:text-error transition-colors" title="Xóa">
                <span class="material-symbols-outlined text-[20px]">delete</span>
              </button>
            </div>
          </td>
        </tr>
      `;
    });

    tableBody.innerHTML = html.join("");
    setPaginationUI();

  } catch (error) {
    console.error("Lỗi hệ thống khi tải hoặc xây dựng bảng giao dịch:", error);
  }
};


document.querySelector('#addTransaction').addEventListener('click', () => {
  window.location.href = "./createTransaction.html";
})
// lấy ra danh sách category
const loadCategoriesToFilter = () => {
  fetchApi(API_CATEGORIES).then(categories => {
    categories.forEach(cate => {
      const option = document.createElement("option");
      option.value = cate.id;
      option.textContent = cate.name;
      filterCategory.appendChild(option);
    });
  });
};

// lọc và tìm kiếm
let searchTimeout;
searchInput.addEventListener("input", (e) => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    params.q = e.target.value.trim();
    params.page = 1;
    drawTransactions();
  }, 400);
});

filterType.addEventListener("change", (e) => {
  params.type = e.target.value;
  params.page = 1;
  drawTransactions();
});

filterCategory.addEventListener("change", (e) => {
  params.categoryId = e.target.value;
  params.page = 1;
  drawTransactions();
});

//loc theo thời gian
filterDate.addEventListener("change", (e) => {
  const value = e.target.value;
  const today = new Date();


  params.date_gte = "";
  params.date_lte = "";

  if (value === "") {

    const firstDayThisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDayThisMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    params.date_gte = formatDateString(firstDayThisMonth);
    params.date_lte = formatDateString(lastDayThisMonth);

  } else if (value === "last-month") {

    const firstDayLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const lastDayLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    params.date_gte = formatDateString(firstDayLastMonth);
    params.date_lte = formatDateString(lastDayLastMonth);

  } else if (value === "7-days") {

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(today.getDate() - 7);
    params.date_gte = formatDateString(sevenDaysAgo);
    params.date_lte = formatDateString(today);
  }

  params.page = 1;
  drawTransactions();
});

// Nút Reset bộ lọc
btnReset.addEventListener("click", () => {
  searchInput.value = "";
  filterType.value = "";
  filterCategory.value = "";
  filterDate.value = "";

  params.q = "";
  params.type = "";
  params.categoryId = "";
  params.date_gte = "";
  params.date_lte = "";
  params.page = 1;

  // Thực thi thiết lập mặc định bộ lọc khoảng ngày cho 'Tháng này' khi reset (Tùy chọn)
  const today = new Date();
  const firstDayThisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastDayThisMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  params.date_gte = formatDateString(firstDayThisMonth);
  params.date_lte = formatDateString(lastDayThisMonth);

  drawTransactions();
});



// xử lý phân trang
const setPaginationUI = () => {
  listNumberBtn.forEach(btn => {
    const pageNum = parseInt(btn.getAttribute('data-page'));
    if (pageNum === params.page) {
      btn.className = 'pagination-number w-10 h-10 rounded-lg font-label-md transition-all bg-primary text-on-primary shadow-sm';
    } else {
      btn.className = 'pagination-number w-10 h-10 rounded-lg font-label-md transition-all text-on-surface-variant hover:bg-surface-container-low';
    }
  });
  prevBtn.disabled = params.page <= 1;
  nextBtn.disabled = params.page >= 3;
};

listNumberBtn.forEach(btn => {
  btn.addEventListener('click', () => {
    params.page = parseInt(btn.getAttribute('data-page'));
    drawTransactions();
  });
});

prevBtn.addEventListener("click", () => {
  if (params.page > 1) {
    params.page--;
    drawTransactions();
  }
});

nextBtn.addEventListener("click", () => {
  if (params.page < 3) {
    params.page++;
    drawTransactions();
  }
});

// xóa giao dịch
tableBody.addEventListener("click", (e) => {
  // Logic Xóa
  const deleteBtn = e.target.closest("[btn-delete]");
  if (deleteBtn) {
    const id = deleteBtn.getAttribute("data-id");
    if (confirm("Bạn có chắc muốn xóa giao dịch này không?")) {
      fetchApi(`${API_TRANSACTIONS}/${id}`, { method: "DELETE" })
        .then(() => {
          alert("Xóa giao dịch thành công!");
          drawTransactions();
        })
        .catch(err => alert("Xóa thất bại!"));
    }
    return;
  }

});



// Khởi chạy ứng dụng lần đầu tiên
loadCategoriesToFilter();

// Kích hoạt mặc định bộ lọc khoảng ngày cho 'Tháng này' ngay khi load trang
const initDateFilter = () => {
  const today = new Date();
  const firstDayThisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastDayThisMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  params.date_gte = formatDateString(firstDayThisMonth);
  params.date_lte = formatDateString(lastDayThisMonth);
};
initDateFilter();

drawTransactions();