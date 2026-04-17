// ==========================================
// CONFIGURATION
// 請在此替換為您的 Google Apps Script 部署網址
// ==========================================
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbx9LnYwtbEXV62dXUYCk_j5qD8dUmhamoA2a2OMmlSP9UJMsrf-pizkwA3izw-_6Jwy/exec';
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    // 檢查目前在哪個頁面
    const isIndex = document.getElementById('feedbackForm');
    const isAdmin = document.getElementById('loginForm');

    if (isIndex) {
        initFeedbackForm();
    }

    if (isAdmin) {
        initAdminPanel();
    }
});

// === 顧客回饋表單邏輯 ===
function initFeedbackForm() {
    const form = document.getElementById('feedbackForm');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('span');
    const loader = document.getElementById('submitLoader');
    const successMsg = document.getElementById('successMessage');
    const errorMsg = document.getElementById('errorMessage');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE') {
            alert('系統尚未設定完成！請先在 app.js 中設定您的 Google Apps Script 網址。');
            return;
        }

        // 顯示載入中狀態
        btnText.style.display = 'none';
        loader.style.display = 'block';
        submitBtn.disabled = true;
        successMsg.classList.add('hidden');
        errorMsg.classList.add('hidden');

        // 收集表單資料
        const formData = new FormData(form);
        const params = new URLSearchParams();
        params.append('action', 'submit');
        for (const [key, value] of formData.entries()) {
            params.append(key, value);
        }

        try {
            // 透過 GET 請求傳送至 Google Apps Script 以避免 CORS 問題
            const response = await fetch(`${SCRIPT_URL}?${params.toString()}`);
            const result = await response.json();

            if (result.result === 'success') {
                form.reset();
                successMsg.classList.remove('hidden');
            } else {
                throw new Error('API returned error');
            }
        } catch (error) {
            console.error('Error submitting feedback:', error);
            errorMsg.classList.remove('hidden');
        } finally {
            // 恢復按鈕狀態
            btnText.style.display = 'inline';
            loader.style.display = 'none';
            submitBtn.disabled = false;
        }
    });
}

// === 後台管理邏輯 ===
function initAdminPanel() {
    const loginForm = document.getElementById('loginForm');
    const loginSection = document.getElementById('loginSection');
    const dashboardSection = document.getElementById('dashboardSection');

    // 檢查是否已登入 (利用 sessionStorage)
    const storedUser = sessionStorage.getItem('adminUser');
    const storedPass = sessionStorage.getItem('adminPass');

    if (storedUser && storedPass) {
        showDashboard(storedUser, storedPass);
    }

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE') {
            alert('系統尚未設定完成！請先在 app.js 中設定您的 Google Apps Script 網址。');
            return;
        }

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        const loginBtn = document.getElementById('loginBtn');
        const btnText = loginBtn.querySelector('span');
        const loader = document.getElementById('loginLoader');
        const errorMsg = document.getElementById('loginError');

        // 顯示載入中
        btnText.style.display = 'none';
        loader.style.display = 'block';
        loginBtn.disabled = true;
        errorMsg.classList.add('hidden');

        try {
            const params = new URLSearchParams({
                action: 'login',
                username: username,
                password: password
            });

            const response = await fetch(`${SCRIPT_URL}?${params.toString()}`);
            const result = await response.json();

            if (result.result === 'success') {
                sessionStorage.setItem('adminUser', username);
                sessionStorage.setItem('adminPass', password);
                showDashboard(username, password);
            } else {
                errorMsg.innerText = '帳號或密碼錯誤';
                errorMsg.classList.remove('hidden');
            }
        } catch (error) {
            console.error('Login error:', error);
            errorMsg.innerText = '連線錯誤，請檢查網址或網路狀態。';
            errorMsg.classList.remove('hidden');
        } finally {
            btnText.style.display = 'inline';
            loader.style.display = 'none';
            loginBtn.disabled = false;
        }
    });

    document.getElementById('logoutBtn').addEventListener('click', () => {
        sessionStorage.removeItem('adminUser');
        sessionStorage.removeItem('adminPass');
        dashboardSection.classList.add('hidden');
        loginSection.classList.remove('hidden');
        loginForm.reset();
    });

    document.getElementById('refreshBtn').addEventListener('click', () => {
        const user = sessionStorage.getItem('adminUser');
        const pass = sessionStorage.getItem('adminPass');
        if (user && pass) {
            fetchData(user, pass);
        }
    });
}

async function showDashboard(username, password) {
    document.getElementById('loginSection').classList.add('hidden');
    document.getElementById('dashboardSection').classList.remove('hidden');
    await fetchData(username, password);
}

async function fetchData(username, password) {
    const tableLoader = document.getElementById('tableLoader');
    const table = document.getElementById('feedbackTable');
    const tbody = document.getElementById('feedbackBody');
    const noData = document.getElementById('noDataMessage');

    tableLoader.style.display = 'block';
    table.classList.add('hidden');
    noData.classList.add('hidden');

    try {
        const params = new URLSearchParams({
            action: 'getData',
            username: username,
            password: password
        });

        const response = await fetch(`${SCRIPT_URL}?${params.toString()}`);
        const result = await response.json();

        if (result.result === 'success') {
            const data = result.data;
            tbody.innerHTML = '';

            if (data && data.length > 0) {
                data.forEach(row => {
                    const tr = document.createElement('tr');

                    // 格式化日期字串
                    let timeStr = row['Timestamp'] || row['時間'] || '';
                    try {
                        const dateObj = new Date(timeStr);
                        if (!isNaN(dateObj.getTime())) {
                            timeStr = dateObj.toLocaleString('zh-TW', {
                                year: 'numeric', month: '2-digit', day: '2-digit',
                                hour: '2-digit', minute: '2-digit'
                            });
                        }
                    } catch (e) { }

                    const rating = row['Rating'] || row['評分'] || '';
                    const stars = '★'.repeat(parseInt(rating) || 0);

                    tr.innerHTML = `
                        <td style="white-space: nowrap; font-size: 0.9em; color: var(--text-muted)">${escapeHtml(timeStr)}</td>
                        <td style="font-weight: 500">${escapeHtml(row['Name'] || row['姓名'] || '')}</td>
                        <td>${escapeHtml(row['Email'] || row['信箱'] || '')}</td>
                        <td><span class="rating-badge">${stars} ${escapeHtml(rating)}/5</span></td>
                        <td style="word-break: break-all;">${escapeHtml(row['Message'] || row['心得內容'] || '')}</td>
                    `;
                    tbody.appendChild(tr);
                });
                table.classList.remove('hidden');
            } else {
                noData.classList.remove('hidden');
            }
        } else {
            alert('驗證失敗，請重新登入');
            document.getElementById('logoutBtn').click();
        }
    } catch (error) {
        console.error('Fetch data error:', error);
        noData.innerText = '讀取資料失敗，請重新整理試試看。';
        noData.classList.remove('hidden');
    } finally {
        tableLoader.style.display = 'none';
    }
}

// 防範 XSS 攻擊的工具函數
function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return unsafe
        .toString()
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
