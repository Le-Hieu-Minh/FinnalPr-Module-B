import { fetchApi } from "./fetchApi.js";
import { API_CATEGORIES } from "./const.js";
import { params } from "./variable.js";



const categoriesGrid = document.querySelector('#categories-grid');

//vẽ ra 
export const drawCategory = () => {

  const query = params.type ? `type=${params.type}` : `_page=${params.page}&_limit=${params.limit}`;

  const api = `${API_CATEGORIES}?${query}`;

  fetchApi(api)
    .then(dataCategory => {
      console.log(dataCategory);

      let html = dataCategory.map(item => {
        return `
          <div class="bg-surface-container-lowest p-lg rounded-xl card-shadow border border-transparent hover:border-primary-container transition-all group ">
            <div class="flex justify-between items-start mb-md">
              <div class="p-3 rounded-2xl bg-orange-100 text-orange-600">
                <span class="material-symbols-outlined text-2xl" data-icon="restaurant">restaurant</span>
              </div>
              <div class="flex gap-xs opacity-0 group-hover:opacity-100 transition-opacity">
                <button edit  class="p-2 hover:bg-surface-container-low rounded-lg text-on-surface-variant" title="Chỉnh sửa">
                  <span data-id="${item.id}" class="material-symbols-outlined text-sm" data-icon="edit">edit</span>
                </button>
                <button delete  class="p-2 hover:bg-error-container hover:text-error rounded-lg text-on-surface-variant" title="Xóa">
                  <span data-id="${item.id}" class="material-symbols-outlined text-sm" data-icon="delete">delete</span>
                </button>
              </div>
            </div>
            <h3 class="font-headline-sm text-headline-sm mb-xs">${item.name}</h3>
          </div>
        `;
      });

      categoriesGrid.innerHTML = html.join("");

    })
    .catch(error => console.error("Lỗi lấy danh mục:", error));
}

//lọc theo thu và chi
const tabExpenses = document.querySelector('#tab-expenses');
const tabIncome = document.querySelector('#tab-income');


const setActiveTab = (activeTab, inactiveTab) => {
  const activeClasses = ['bg-surface-container-lowest', 'text-primary', 'shadow-sm'];
  const inactiveClasses = ['text-on-surface-variant', 'hover:text-on-surface'];


  activeTab.classList.add(...activeClasses);
  activeTab.classList.remove(...inactiveClasses);

  inactiveTab.classList.remove(...activeClasses);
  inactiveTab.classList.add(...inactiveClasses);
};

if (tabExpenses && tabIncome) {
  tabExpenses.addEventListener('click', () => {
    params.type = 'expense';
    setActiveTab(tabExpenses, tabIncome);
    drawCategory();
  });

  tabIncome.addEventListener('click', () => {
    params.type = 'income';
    setActiveTab(tabIncome, tabExpenses);
    drawCategory();
  });
}


//phân trang
const prev = document.querySelector("#paginationPrev");
const next = document.querySelector("#paginationNext");

const listNumber = document.querySelectorAll('.pagination-number');

const setPaginationUI = () => {
  listNumber.forEach(btn => {
    const number = parseInt(btn.getAttribute('data-page'));
    if (number === params.page) {
      btn.classList = 'w-10 h-10 rounded-lg font-label-md transition-all bg-primary text-on-primary shadow-sm';
    } else {
      btn.classList = 'w-10 h-10 rounded-lg font-label-md transition-all text-on-surface-variant hover:bg-surface-container-low';
    }
  });
  prev.disabled = params.page <= 1;
  next.disabled = params.page >= 3;
}

listNumber.forEach(btn => {
  btn.addEventListener('click', () => {
    const number = parseInt(btn.getAttribute('data-page'));
    params.page = number;
    setPaginationUI();
    drawCategory();
  })
});

prev.addEventListener("click", () => {
  if (params.page > 1) {
    params.page--;
    setPaginationUI();
    drawCategory();
  }
});

next.addEventListener("click", () => {
  if (params.page < 3) {
    params.page++;
    setPaginationUI();
    drawCategory();
  }
});

//xóa va sua category

categoriesGrid.addEventListener('click', (e) => {

  const btnDelete = e.target.closest('[delete]');
  if (btnDelete) {
    e.preventDefault();


    const spanIcon = btnDelete.querySelector('span[data-id]');
    const id = parseInt(spanIcon.getAttribute('data-id'));

    const confirmDelete = confirm('Bạn có chắc chắn muốn xóa danh mục này không?');
    if (confirmDelete) {
      const api = `${API_CATEGORIES}/${id}`;
      fetchApi(api, {
        method: "DELETE"
      }).then(() => {
        alert('Xóa thành công!');
        drawCategory();
      }).catch(error => console.error("Lỗi khi xóa:", error));
    }
    return;
  }


  const btnEdit = e.target.closest('[edit]');
  if (btnEdit) {
    e.preventDefault();


    const spanIcon = btnEdit.querySelector('span[data-id]');
    const id = parseInt(spanIcon.getAttribute('data-id'));




    window.location.href = `./createCategory.html?id=${id}`
  }
});

document.querySelector('#addCategory').addEventListener('click', () => {
  window.location.href = "./createCategory.html"
});
drawCategory();