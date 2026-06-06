import { fetchApi } from "./fetchApi.js";
import { API_TRANSACTIONS } from './const.js';



// kiểm tra đăng nhập
const token = localStorage.getItem("accessToken");
const storageUser = JSON.parse(localStorage.getItem("user"));

if (!token || !storageUser) {
  alert("Vui lòng đăng nhập hệ thống!");
  window.location.href = "./login.html";
}

const currentUserId = storageUser.id;


const form = document.querySelector("#edit-balance-form");
const balanceInput = document.querySelector("#balance");



let currentBalance = 0;


// khởi tạo trang
const initPage = async () => {
  try {
    // Lấy toàn bộ giao dịch của người dùng này về để tính toán số dư thực tế
    const transactions = await fetchApi(`${API_TRANSACTIONS}?userId=${currentUserId}`);

    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(trans => {
      if (trans.type === "income") {
        totalIncome += trans.amount;
      } else if (trans.type === "expense") {
        totalExpense += trans.amount;
      }
    });

    // Số dư hiện tại = Tổng Thu - Tổng Chi
    currentBalance = totalIncome - totalExpense;

    balanceInput.value = currentBalance;

  } catch (error) {
    console.error("Lỗi khi tính toán số dư hiện tại:", error);
  }
};

// dạng tiền tệ thời gian thực khi người dùng đang gõ phím 
balanceInput.addEventListener("input", (e) => {
  let value = e.target.value.replace(/[^0-9]/g, "");
  if (value) {
    e.target.value = value;
  } else {
    e.target.value = "0";
  }
});




document.querySelector("#btnBack").addEventListener("click", () => { window.history.back() });
document.querySelector("#btnCancel").addEventListener("click", () => { window.history.back() });


form.addEventListener("submit", async (e) => {
  e.preventDefault();

  // Lấy số dư mới người dùng muốn sửa đổi
  const newBalance = balanceInput.value;


  if (newBalance === currentBalance) {
    alert("Số dư mới trùng với số dư hiện tại. Không có thay đổi nào được lưu!");
    window.location.href = "./index.html";
    return;
  }

  // Khởi tạo khung giao dịch bù trừ sẵn sàng gửi lên server
  let adjustTransaction = {
    userId: currentUserId,
    title: "Sửa ví",
    amount: 0,
    type: "",
    categoryId: null,
    date: new Date().toISOString().split('T')[0]
  };

  // so sánh giao dịch
  if (newBalance > currentBalance) {
    adjustTransaction.type = "income";
    adjustTransaction.amount = newBalance - currentBalance;
  } else {
    adjustTransaction.type = "expense";
    adjustTransaction.amount = currentBalance - newBalance;
  }

  try {

    await fetchApi(API_TRANSACTIONS, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(adjustTransaction)
    });
    window.location.href = "./index.html";
    alert(`Cập nhật số dư thành công! Hệ thống đã tạo lệnh điều chỉnh (${adjustTransaction.type === 'income' ? '+' : '-'} ${adjustTransaction.amount} đ)`);


  } catch (error) {
    console.error("Lỗi trong quá trình cập nhật số dư:", error);
    alert("Cập nhật số dư thất bại, vui lòng thử lại sau.");
  }
});


initPage();