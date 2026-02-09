const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const laundryForm = document.getElementById('laundryForm');
const loginMessage = document.getElementById('loginMessage');
const registerMessage = document.getElementById('registerMessage');
const message = document.getElementById('message');
const currentUser = document.getElementById('currentUser');
const totalCount = document.getElementById('totalCount');
const tableBody = document.getElementById('tableBody');
const dashboardTitle = document.getElementById('dashboardTitle');
const inputByHeader = document.getElementById('inputByHeader');
const actionHeader = document.getElementById('actionHeader');
const photoHeader = document.getElementById('photoHeader');
const takePhoto = document.getElementById('takePhoto');
const cameraSection = document.getElementById('cameraSection');
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const captureBtn = document.getElementById('captureBtn');
const retakeBtn = document.getElementById('retakeBtn');
const addAnotherBtn = document.getElementById('addAnotherBtn');
const switchCameraBtn = document.getElementById('switchCameraBtn');
const photoPreviews = document.getElementById('photoPreviews');
const submitBtn = document.getElementById('submitBtn');

let stream;
let photoData = [];
let currentFacingMode = 'user'; // 'user' untuk depan, 'environment' untuk belakang

// Load data dari localStorage
let users = JSON.parse(localStorage.getItem('users')) || [
    { username: 'admin', password: 'admin123', role: 'admin' }
];
let laundryData = JSON.parse(localStorage.getItem('laundryData')) || [];
let currentLoggedUser = JSON.parse(localStorage.getItem('currentUser'));

// Cek session saat load
if (currentLoggedUser) {
    showMain();
} else {
    showLogin();
}

// Fungsi navigasi
function showLogin() {
    document.getElementById('login').classList.remove('hidden');
    document.getElementById('register').classList.add('hidden');
    document.getElementById('main').classList.add('hidden');
}

function showRegister() {
    document.getElementById('register').classList.remove('hidden');
    document.getElementById('login').classList.add('hidden');
    document.getElementById('main').classList.add('hidden');
}

function showMain() {
    document.getElementById('main').classList.remove('hidden');
    document.getElementById('login').classList.add('hidden');
    document.getElementById('register').classList.add('hidden');
    currentUser.textContent = currentLoggedUser.username;
    showForm();
}

// Event listeners
document.getElementById('showRegister').addEventListener('click', showRegister);
document.getElementById('showLogin').addEventListener('click', showLogin);
document.getElementById('navForm').addEventListener('click', showForm);
document.getElementById('navDashboard').addEventListener('click', showDashboard);
document.getElementById('logout').addEventListener('click', logout);
takePhoto.addEventListener('change', toggleCamera);
captureBtn.addEventListener('click', capturePhoto);
retakeBtn.addEventListener('click', retakePhoto);
addAnotherBtn.addEventListener('click', addAnotherPhoto);
switchCameraBtn.addEventListener('click', switchCamera);

// Login
loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
        currentLoggedUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        showMain();
    } else {
        loginMessage.textContent = 'Username atau password salah!';
        loginMessage.style.color = 'red';
    }
});

// Register
registerForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('regUsername').value;
    const password = document.getElementById('regPassword').value;
    
    if (users.find(u => u.username === username)) {
        registerMessage.textContent = 'Username sudah ada!';
        registerMessage.style.color = 'red';
    } else {
        const newUser = { username, password, role: 'user' };
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        registerMessage.textContent = 'Akun berhasil dibuat! Silakan login.';
        registerMessage.style.color = 'green';
        setTimeout(() => showLogin(), 2000);
    }
});

// Toggle kamera
function toggleCamera() {
    if (takePhoto.checked) {
        cameraSection.classList.remove('hidden');
        startCamera();
    } else {
        cameraSection.classList.add('hidden');
        stopCamera();
        photoData = [];
        photoPreviews.innerHTML = '';
        retakeBtn.classList.add('hidden');
        addAnotherBtn.classList.add('hidden');
        switchCameraBtn.classList.add('hidden');
    }
}

// Start kamera
async function startCamera() {
    try {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
        stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: currentFacingMode }
        });
        video.srcObject = stream;
        switchCameraBtn.classList.remove('hidden');
    } catch (err) {
        alert('Tidak dapat akses kamera: ' + err.message);
    }
}

// Stop kamera
function stopCamera() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        video.srcObject = null;
    }
}

// Switch kamera
function switchCamera() {
    currentFacingMode = currentFacingMode === 'user' ? 'environment' : 'user';
    startCamera();
}

// Capture foto
function capturePhoto() {
    const context = canvas.getContext('2d');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0);
    const photo = canvas.toDataURL('image/png');
    photoData.push(photo);
    updatePhotoPreviews();
    retakeBtn.classList.remove('hidden');
    if (photoData.length < 5) {
        addAnotherBtn.classList.remove('hidden');
    } else {
        addAnotherBtn.classList.add('hidden');
    }
    captureBtn.classList.add('hidden');
    stopCamera();
    switchCameraBtn.classList.add('hidden');
}

// Retake foto (hapus foto terakhir)
function retakePhoto() {
    if (photoData.length > 0) {
        photoData.pop();
        updatePhotoPreviews();
    }
    if (photoData.length === 0) {
        retakeBtn.classList.add('hidden');
        addAnotherBtn.classList.add('hidden');
        captureBtn.classList.remove('hidden');
        startCamera();
    } else {
        retakeBtn.classList.remove('hidden');
        addAnotherBtn.classList.remove('hidden');
        captureBtn.classList.add('hidden');
    }
}

// Add another photo
function addAnotherPhoto() {
    retakeBtn.classList.add('hidden');
    addAnotherBtn.classList.add('hidden');
    captureBtn.classList.remove('hidden');
    startCamera();
}

// Update photo previews
function updatePhotoPreviews() {
    photoPreviews.innerHTML = '';
    photoData.forEach((photo, index) => {
        const img = document.createElement('img');
        img.src = photo;
        img.onclick = () => viewPhoto(photo);
        photoPreviews.appendChild(img);
    });
}

// Submit laundry form
laundryForm.addEventListener('submit', function(e) {
    e.preventDefault();
    submitBtn.textContent = 'Menyimpan...';
    submitBtn.disabled = true;
    
    const customerName = document.getElementById('customerName').value;
    const linenType = document.getElementById('linenType').value;
    const quantityText = document.getElementById('quantity').value;
    const shirtSize = document.getElementById('shirtSize').value;
    const pantsSize = document.getElementById('pantsSize').value;
    const paymentStatus = document.getElementById('paymentStatus').value;
    const notes = document.getElementById('notes').value;
    
    // Parse quantity dari teks (ekstrak angka desimal)
    const quantityMatch = quantityText.match(/(\d+(\.\d+)?)/);
    const quantity = quantityMatch ? parseFloat(quantityMatch[0]) : null;
    
    if (quantity === null || isNaN(quantity)) {
        alert('Masukkan jumlah yang valid, contoh: 0.5 kg atau 1 setel');
        submitBtn.textContent = 'Terima Laundry';
        submitBtn.disabled = false;
        return;
    }
    
    const newEntry = {
        id: Date.now(),
        customerName,
        linenType,
        quantity: quantityText, // Simpan teks asli untuk display
        shirtSize: shirtSize || '-', // Jika kosong, tampilkan '-'
        pantsSize: pantsSize || '-',
        paymentStatus,
        notes,
        status: 'Diterima',
        inputBy: currentLoggedUser.username,
        timestamp: new Date().toLocaleString(),
        photos: photoData.slice() // Copy array
    };
    
    laundryData.push(newEntry);
    localStorage.setItem('laundryData', JSON.stringify(laundryData));
    
    laundryForm.reset();
    toggleCamera(); // Reset kamera
    message.textContent = 'Laundry berhasil diterima!';
    submitBtn.textContent = 'Terima Laundry';
    submitBtn.disabled = false;
    setTimeout(() => message.textContent = '', 3000);
});

// Show form
function showForm() {
    document.getElementById('formPage').classList.remove('hidden');
    document.getElementById('dashboard').classList.add('hidden');
}

// Show dashboard
function showDashboard() {
    document.getElementById('dashboard').classList.remove('hidden');
    document.getElementById('formPage').classList.add('hidden');
    
    if (currentLoggedUser.role === 'admin') {
        dashboardTitle.textContent = 'Dashboard Admin';
        inputByHeader.classList.remove('hidden');
        actionHeader.classList.remove('hidden');
        photoHeader.classList.remove('hidden');
        renderTable(laundryData); // Semua data
    } else {
        dashboardTitle.textContent = 'Dashboard Pribadi';
        inputByHeader.classList.add('hidden');
        actionHeader.classList.add('hidden');
        photoHeader.classList.remove('hidden');
        const userData = laundryData.filter(item => item.inputBy === currentLoggedUser.username);
        renderTable(userData); // Hanya data user
    }
}

// Render tabel
function renderTable(data) {
    tableBody.innerHTML = '';
    data.forEach(item => {
        const row = document.createElement('tr');
        const isAdmin = currentLoggedUser.role === 'admin';
        const photoCell = item.photos && item.photos.length > 0 ? item.photos.map(photo => `<img src="${photo}" width="50" onclick="viewPhoto('${photo}')">`).join(' ') : 'Tidak ada';
        row.innerHTML = `
            <td>${item.customerName}</td>
            <td>${item.linenType}</td>
            <td>${item.quantity}</td>
            <td>${item.shirtSize}</td>
            <td>${item.pantsSize}</td>
            <td>${item.paymentStatus}</td>
            <td>${item.notes}</td>
            <td>${item.status}</td>
            <td>${item.timestamp}</td>
            <td class="${isAdmin ? '' : 'hidden'}">${item.inputBy}</td>
            <td>${photoCell}</td>
            <td class="${isAdmin ? '' : 'hidden'}"><button class="delete-btn" onclick="deleteItem(${item.id})">Delete</button> <button class="update-btn" onclick="updatePayment(${item.id})">Update Pembayaran</button></td>
        `;
        tableBody.appendChild(row);
    });
    totalCount.textContent = data.length;
}

// View foto (modal sederhana)
function viewPhoto(src) {
    const modal = document.createElement('div');
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100%';
    modal.style.height = '100%';
    modal.style.background = 'rgba(0,0,0,0.8)';
    modal.style.display = 'flex';
    modal.style.justifyContent = 'center';
    modal.style.alignItems = 'center';
    modal.innerHTML = `<img src="${src}" style="max-width:90%; max-height:90%;"><br><button onclick="this.parentElement.remove()">Tutup</button>`;
    document.body.appendChild(modal);
}

// Delete item (hanya admin)
function deleteItem(id) {
    if (currentLoggedUser.role !== 'admin') {
        alert('Hanya admin yang bisa menghapus data!');
        return;
    }
    if (confirm('Yakin hapus data ini?')) {
        laundryData = laundryData.filter(item => item.id !== id);
        localStorage.setItem('laundryData', JSON.stringify(laundryData));
        showDashboard(); // Refresh dashboard
    }
}

// Update payment (hanya admin)
function updatePayment(id) {
    if (currentLoggedUser.role !== 'admin') {
        alert('Hanya admin yang bisa update pembayaran!');
        return;
    }
    const item = laundryData.find(l => l.id === id);
    if (item) {
        item.paymentStatus = item.paymentStatus === 'Belum Bayar' ? 'Sudah Bayar' : 'Belum Bayar';
        localStorage.setItem('laundryData', JSON.stringify(laundryData));
        showDashboard(); // Refresh dashboard
    }
}

// Logout
function logout() {
    localStorage.removeItem('currentUser');
    currentLoggedUser = null;
    showLogin();
}