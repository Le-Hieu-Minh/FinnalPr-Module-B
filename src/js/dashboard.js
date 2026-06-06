import { fetchApi } from "./fetchApi.js";
import { API_TRANSACTIONS, API_CATEGORIES } from "./const.js";


// kiểm tra đăng nhập
const token = localStorage.getItem("accessToken");
const storageUser = JSON.parse(localStorage.getItem("user"));

if (!token || !storageUser) {
  alert("Vui lòng đăng nhập hệ thống!");
  window.location.href = "./login.html";
}

const currentUserId = storageUser.id;

// định dạng lại tiền tệ
const formatVND = (value) => new Intl.NumberFormat('vi-VN').format(value) + " ₫";

//tính toán và hiện thị số dư
const initSummaryStats = async (transactions) => {
  let totalIncome = 0;
  let totalExpense = 0;


  transactions.forEach(trans => {
    if (trans.type === "income") {
      totalIncome += trans.amount;
    } else if (trans.type === "expense") {
      totalExpense += trans.amount;
    }
  });


  const totalBalance = totalIncome - totalExpense;


  document.querySelector("#totalBalance").textContent = formatVND(totalBalance);
  document.querySelector("#totalIncome").textContent = "+" + formatVND(totalIncome);
  document.querySelector("#totalExpense").textContent = "-" + formatVND(totalExpense);
};




const drawRecentTransactions = (transactions, categories) => {
  const recentList = document.querySelector("#recentTransactionsList");
  if (!recentList) return;

  // Lấy tối đa 4 giao dịch mới nhất
  const recentItems = transactions.slice(0, 4);

  if (recentItems.length === 0) {
    recentList.innerHTML = `<p class="text-on-surface-variant/60 text-body-sm py-md">Chưa có giao dịch nào được ghi nhận.</p>`;
    return;
  }

  const html = recentItems.map(item => {
    const cateDetail = categories.find(c => c.id == item.categoryId) || { name: "Khác", icon: "payments" };

    const isIncome = item.type === "income";
    const amountSign = isIncome ? "+" : "-";
    const amountClass = isIncome ? "text-primary" : "text-error";

    const formattedDate = new Date(item.date).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });

    return `
      <div class="flex items-center justify-between group cursor-pointer">
        <div class="flex items-center gap-md">
          <div class="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant group-hover:bg-primary-container group-hover:text-on-primary-container transition-colors">
            <span class="material-symbols-outlined">'payments'</span>
          </div>
          <div>
            <p class="font-body-md font-medium">${item.title}</p>
            <p class="font-label-sm text-on-surface-variant">${formattedDate} • ${cateDetail.name}</p>
          </div>
        </div>
        <p class="font-body-md font-semibold ${amountClass}">${amountSign}${new Intl.NumberFormat('vi-VN').format(item.amount)} ₫</p>
      </div>
    `;
  });

  recentList.innerHTML = html.join("");
};

const btnLogout = document.querySelector("#btnLogout");

if (btnLogout) {
  btnLogout.addEventListener("click", () => {
    // Hiện hộp thoại xác nhận cho chắc chắn
    const confirmLogout = confirm("Bạn có chắc chắn muốn đăng xuất khỏi hệ thống không?");

    if (confirmLogout) {
      // 1. Xóa sạch bách token và thông tin user trong kho localStorage
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");

      // 2. Thông báo ngắn gọn cho người dùng biết
      alert("Đăng xuất thành công!");

      // 3. Đá người dùng quay trở lại trang Đăng nhập ngay lập tức
      window.location.href = "./login.html";
    }
  });
}

document.querySelector('#showTransaction').addEventListener('click', () => {
  window.location.href = "./transaction.html"
});
document.querySelector('#addTransaction').addEventListener('click', () => {
  window.location.href = "./createTransaction.html"
})

// chạy trang chủ
const initDashboard = async () => {
  try {
    const [transactions, categories] = await Promise.all([
      fetchApi(`${API_TRANSACTIONS}?userId=${currentUserId}&_sort=date&_order=desc`),
      fetchApi(API_CATEGORIES)
    ]);

    // Kích hoạt các bộ phận chức năng còn lại
    initSummaryStats(transactions);

    drawRecentTransactions(transactions, categories);

  } catch (error) {
    console.error("Lỗi hệ thống khi tải tài nguyên trang chủ:", error);
  }
};

// Khởi chạy ứng dụng
initDashboard();