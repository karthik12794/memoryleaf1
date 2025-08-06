// 🧠 Load
window.onload = () => {
  setTimeout(() => {
    document.getElementById("login-intro").style.display = "none";
    if (!localStorage.getItem("userPasscode")) {
      document.getElementById("set-passcode-screen").style.display = "block";
    } else {
      document.getElementById("passcode-screen").style.display = "block";
    }
  }, 4000);
};

// ✅ Set new passcode
function setNewPasscode() {
  const inputs = document.querySelectorAll('#set-passcode-screen input');
  let pass = '';
  inputs.forEach(input => pass += input.value);
  if (pass.length === 4 && /^\d{4}$/.test(pass)) {
    localStorage.setItem("userPasscode", pass);
    alert("✅ Passcode set!");
    document.getElementById("set-passcode-screen").style.display = "none";
    document.getElementById("passcode-screen").style.display = "block";
  } else {
    alert("❌ Invalid Passcode");
  }
}

// 🔓 Verify passcode
function verifyPasscode() {
  const inputs = document.querySelectorAll('#passcode-screen input');
  let entered = '';
  inputs.forEach(input => entered += input.value);
  const saved = localStorage.getItem("userPasscode");

  if (entered === saved) {
    document.getElementById("passcode-screen").style.display = "none";
    document.getElementById("locker").style.display = "block";
    document.getElementById("locker-key").classList.add("rotate");
    setTimeout(() => {
      document.getElementById("locker").style.display = "none";
      document.getElementById("welcome-message").style.display = "block";
    }, 2500);
    setTimeout(() => {
      document.getElementById("welcome-message").style.display = "none";
      document.getElementById("diary-interface").style.display = "block";
    }, 8000);
  } else {
    alert("❌ Wrong passcode");
  }
}

// 📷 Cover preview
document.getElementById("cover-upload").addEventListener("change", function () {
  const file = this.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      document.getElementById("cover-preview").src = e.target.result;
    };
    reader.readAsDataURL(file);
  }
});

// ✅ Open Diary
function openDiary() {
  const name = document.getElementById("diary-name").value;
  if (!name.trim()) return alert("Enter diary name");
  localStorage.setItem("diaryName", name);
  localStorage.setItem("diaryCover", document.getElementById("cover-preview").src);
  document.getElementById("diary-interface").style.display = "none";
  document.getElementById("diary-pages").style.display = "block";
  document.getElementById("diary-title").textContent = name;
  addNewPage();
}

// ➕ Add New Page
function addNewPage() {
  const container = document.getElementById("pages-container");
  const page = document.createElement("div");
  page.className = "diary-page";
  const date = new Date().toLocaleDateString();

  page.innerHTML = `
    <strong>Date: ${date}</strong>
    <textarea placeholder="Write your thoughts..."></textarea><br>
    <input type="file" accept="image/*" onchange="previewImage(event, this)">
    <div class="image-preview"></div>
  `;
  container.appendChild(page);
}

// 🌓 Dark Mode
function toggleDarkMode() {
  document.body.classList.toggle("dark-mode");
}

// 💡 Brightness
function adjustBrightness(value) {
  document.body.style.filter = `brightness(${value}%)`;
}

// 🎵 Play audio
function playSelectedAudio(event) {
  const audio = document.getElementById("audio-player");
  const file = event.target.files[0];
  if (file) {
    const url = URL.createObjectURL(file);
    audio.src = url;
    audio.play();
    audio.style.display = "block";
  }
}

// 🖼️ Preview images
function previewImage(event, input) {
  const previewDiv = input.nextElementSibling;
  previewDiv.innerHTML = '';
  const file = input.files[0];
  if (file) {
    const img = document.createElement("img");
    img.className = "preview-img";
    img.src = URL.createObjectURL(file);
    previewDiv.appendChild(img);
  }
}

// 📄 Export as PDF
async function exportToPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF("p", "mm", "a4");

  const pages = document.querySelectorAll(".diary-page");

  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];

    // Clone page so we can resize without affecting original
    const clone = page.cloneNode(true);
    clone.style.width = "794px"; // A4 width in px @96dpi
    clone.style.padding = "20px";
    document.body.appendChild(clone);

    const canvas = await html2canvas(clone, {
      scale: 2,
      backgroundColor: "#ffffff"
    });

    const imgData = canvas.toDataURL("image/png");
    const imgWidth = 210; // A4 width in mm
    const pageHeight = 295; // A4 height in mm
    const imgHeight = canvas.height * imgWidth / canvas.width;

    if (i !== 0) doc.addPage();
    doc.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);

    document.body.removeChild(clone);
  }

  const name = localStorage.getItem("diaryName") || "MemoryLeaf_Diary";
  doc.save(`${name.replaceAll(' ', '_')}.pdf`);
}

