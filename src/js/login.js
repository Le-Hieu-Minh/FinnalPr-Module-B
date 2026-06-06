const formLogin = document.querySelector("#form-login");

formLogin.addEventListener("submit", async function (event) {
  event.preventDefault();

  const formData = new FormData(formLogin);
  const data = Object.fromEntries(formData);

  if (!data.email || !data.password) {
    alert("Vui lòng nhập đầy đủ thông tin");
    return;
  }

  try {
    const response = await fetch("http://localhost:3000/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: data.email,
        password: data.password,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      alert(result || "Sai tài khoản hoặc mật khẩu");
      return;
    }

    console.log(result);

    localStorage.setItem("accessToken", result.accessToken);
    localStorage.setItem("user", JSON.stringify(result.user));

    alert("Đăng nhập thành công");

    window.location.href = "./index.html";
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