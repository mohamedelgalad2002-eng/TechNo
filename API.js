// --- 0. نظام الـ Auth والصلاحيات ---

// 1. فحص تسجيل الدخول الأساسي
function checkAuth() {
    const user = localStorage.getItem("user");
    if (!user && !window.location.pathname.includes("login.html")) {
        window.location.href = "login.html";
    }
}
checkAuth();

// 2. فحص الصلاحيات (للصفحات المحمية مثل Add Device)
function checkAccess(requiredRole) {
    const userData = JSON.parse(localStorage.getItem("user"));
    if (!userData) { window.location.href = "login.html"; return; }
    
    if (requiredRole && userData.role !== requiredRole) {
        alert("❌ عذراً، ليس لديك صلاحية لهذه الصفحة.");
        window.location.href = "index.html";
    }
}

// 3. تسجيل الخروج
function logout() {
    localStorage.removeItem("user");
    window.location.href = "login.html";
}

// 4. إخفاء الروابط غير المسموح بها في الـ Navbar
window.addEventListener('DOMContentLoaded', () => {
    const userData = JSON.parse(localStorage.getItem("user"));
    if (userData && userData.role !== 'Contributor') {
        const addDeviceLink = document.querySelector('a[href="add-device.html"]');
        if (addDeviceLink) addDeviceLink.style.display = 'none';
    }
});


// --- 1. التعامل مع تسجيل الأجهزة (Add Device) ---
const deviceForm = document.getElementById("deviceForm");
if (deviceForm) {
    // حماية الصفحة: لا يدخلها إلا الـ Contributor
    checkAccess('Contributor');

    deviceForm.onsubmit = async (e) => {
        e.preventDefault();
        const btn = deviceForm.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = "جاري الحفظ...";

        const newDevice = {
            user: document.getElementById("userName").value,
            device: document.getElementById("deviceName").value,
            processor: document.getElementById("procName").value,
            extra: document.getElementById("extraSpecs").value
        };

        try {
            const response = await fetch("http://localhost:3000/user_reviews", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newDevice)
            });
            if (response.ok) {
                alert("✅ تم تسجيل الجهاز بنجاح!");
                deviceForm.reset();
            } else {
                alert("❌ فشل التسجيل.");
            }
        } catch (error) {
            alert("❌ تأكد أن الـ json-server يعمل.");
        } finally {
            btn.disabled = false;
            btn.textContent = "Register Device";
        }
    };
}

// --- 2. التعامل مع الشكاوي (Expert Support) ---
const contactForm = document.getElementById("contactForm");
if (contactForm) {
    contactForm.onsubmit = async (e) => {
        e.preventDefault();
        const btn = contactForm.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = "جاري الإرسال...";

        const newMessage = { 
            name: document.getElementById("userName").value,
            email: document.getElementById("userEmail").value,
            device: document.getElementById("deviceName").value,
            message: document.getElementById("userMessage").value,
            createdAt: new Date().toLocaleString(),
            status: "pending"
        };

        try {
            const response = await fetch("http://localhost:3000/support_messages", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newMessage)
            });
            if (response.ok) {
                const saved = await response.json();
                window.location.href = "support-confirmation.html?id=" + saved.id;
            } else {
                alert("❌ فشل الإرسال.");
                btn.disabled = false;
                btn.textContent = "Submit";
            }
        } catch (error) {
            alert("❌ السيرفر غير متصل.");
            btn.disabled = false;
            btn.textContent = "Submit";
        }
    };
}

// --- 3. عرض البيانات في صفحة الـ Specs ---
async function loadComparison() {
    const container = document.getElementById("comparison-results");
    if (!container) return;
    try {
        const res = await fetch("http://localhost:3000/user_reviews");
        const data = await res.json();
        container.innerHTML = data.map(item => `
            <div class="tech-card">
                <h3>${item.device}</h3>
                <p>👤 <strong>Added by:</strong> ${item.user}</p>
                <p>⚙️ <strong>CPU:</strong> ${item.processor}</p>
                <p>🔋 <strong>Battery/RAM:</strong> ${item.extra}</p>
            </div>
        `).join('');
    } catch (error) {
        console.error("خطأ في جلب البيانات:", error);
    }
}
loadComparison();

// --- 4. عرض الرسائل (Dashboard) ---
async function fetchAllMessages() {
    const tableBody = document.getElementById("messages-body");
    if (!tableBody) return;
    try {
        const response = await fetch("http://localhost:3000/support_messages");
        const messages = await response.json();
        tableBody.innerHTML = messages.map(msg => `
            <tr>
                <td>${msg.name}</td>
                <td>${msg.email}</td>
                <td>${msg.device || '-'}</td>
                <td>${msg.message}</td>
                <td><strong>${msg.status || 'pending'}</strong></td>
                <td>
                    <button class="btn-action ${msg.status === 'Done' ? 'done-btn' : 'pending-btn'}" 
                            onclick="toggleStatus('${msg.id}', '${msg.status}')">
                        ${msg.status === 'Done' ? 'Undo' : 'Mark Done'}
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        tableBody.innerHTML = '<tr><td colspan="6">فشل الاتصال بالسيرفر!</td></tr>';
    }
}

// دالة تحديث الحالة
async function toggleStatus(id, currentStatus) {
    const newStatus = (currentStatus === 'pending') ? 'Done' : 'pending';
    await fetch(`http://localhost:3000/support_messages/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
    });
    fetchAllMessages();
}

// تشغيل جلب الرسائل
if (document.getElementById("messages-body")) {
    fetchAllMessages();
}