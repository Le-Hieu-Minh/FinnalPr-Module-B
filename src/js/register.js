const formRegister = document.querySelector("#form-register");

formRegister.addEventListener("submit", async function (event) {
  event.preventDefault();

  const formData = new FormData(formRegister);
  const data = Object.fromEntries(formData);

  if (
    !data.fullName.trim() ||
    !data.email.trim() ||
    !data.password.trim()
  ) {
    alert("Vui lòng nhập đầy đủ thông tin");
    return;
  }

  try {
    const checkEmail = await fetch(
      `http://localhost:3000/users?email=${data.email}`
    );

    const users = await checkEmail.json();

    if (users.length > 0) {
      alert("Email đã tồn tại");
      return;
    }

    const register = await fetch(
      "http://localhost:3000/users",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      }
    );

    if (!register.ok) {
      throw new Error("Đăng ký thất bại");
    }
    window.location.href = "./login.html";

    alert("Đăng ký thành công");

  } catch (error) {
    console.log(error);
    alert("Không thể kết nối server");
  }
});


const password = document.getElementById("password");
const toggle_password = document.querySelector(`.toggle-password`);
toggle_password.addEventListener('click', () => {
  password.type === 'password' ? password.type = 'text' : password.type = 'password';
});