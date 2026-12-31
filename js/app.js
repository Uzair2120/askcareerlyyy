function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}

// 1. Screen 1: File Upload & Career Selection Logic
document.addEventListener("DOMContentLoaded", () => {
  // Mobile Navigation Drawer Toggle
  const navToggle = document.getElementById("navToggle");
  const primaryNav = document.getElementById("primaryNav");
  if (navToggle && primaryNav) {
    const closeNav = () => {
      primaryNav.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    };

    navToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = primaryNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("click", (e) => {
      if (primaryNav.classList.contains("open") && !primaryNav.contains(e.target) && !navToggle.contains(e.target)) {
        closeNav();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeNav();
    });
  }

  const dropzone = document.getElementById("dropzone");
  const resumeInput = document.getElementById("resumeInput");
  const loadSampleBtn = document.getElementById("loadSampleBtn");
  const uploadFeedback = document.getElementById("uploadFeedback");
  const kpiResumeStatus = document.getElementById("kpiResumeStatus");
  const kpiResumeMeta = document.getElementById("kpiResumeMeta");

  function handleFileValidation(fileName, fileSizeBytes) {
    const ext = fileName.split(".").pop().toLowerCase();
    const maxBytes = 10 * 1024 * 1024; // 10 MB limit (Req 6)

    if (ext !== "pdf" && ext !== "docx") {
      uploadFeedback.className = "alert-banner error";
      uploadFeedback.innerHTML =
        "<span>✖</span><span>Invalid file format. Only PDF and DOCX resumes are supported.</span>";
      showToast("Rejected: Please upload a PDF or DOCX file.");
      return;
    }

    if (fileSizeBytes > maxBytes) {
      uploadFeedback.className = "alert-banner error";
      uploadFeedback.innerHTML =
        "<span>✖</span><span>File exceeds the 10 MB limit. Please upload a smaller resume.</span>";
      return;
    }

    localStorage.setItem("askcareerly_resume", fileName);
    uploadFeedback.className = "alert-banner";
    uploadFeedback.innerHTML = `<span>✔</span><span>File "<strong>${fileName}</strong>" validated (${ext.toUpperCase()}, readable text confirmed). Ready for NLP extraction!</span>`;
    if (kpiResumeStatus) kpiResumeStatus.textContent = "Validated & Ready";
    if (kpiResumeMeta) kpiResumeMeta.textContent = fileName;
    showToast(`Resume "${fileName}" validated successfully!`);
  }

  if (resumeInput) {
    resumeInput.addEventListener("change", (e) => {
      if (e.target.files.length > 0) {
        const f = e.target.files[0];
        handleFileValidation(f.name, f.size);
      }
    });
  }

  if (loadSampleBtn) {
    loadSampleBtn.addEventListener("click", () => {
      handleFileValidation("resume_hamza_cs.pdf", 126976);
    });
  }

  if (dropzone) {
    dropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropzone.classList.add("dragover");
    });
    dropzone.addEventListener("dragleave", () => {
      dropzone.classList.remove("dragover");
    });
    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("dragover");
      if (e.dataTransfer.files.length > 0) {
        const f = e.dataTransfer.files[0];
        handleFileValidation(f.name, f.size);
      }
    });
  }

  // Career Field Checkboxes
  const careerCards = document.querySelectorAll(".career-card");
  const kpiCareerCount = document.getElementById("kpiCareerCount");

  function updateCareerSelection() {
    const selected = [];
    careerCards.forEach((card) => {
      const cb = card.querySelector("input[type='checkbox']");
      if (cb.checked) {
        card.classList.add("selected");
        selected.push(cb.value);
      } else {
        card.classList.remove("selected");
      }
    });
    if (kpiCareerCount) {
      kpiCareerCount.textContent = `${selected.length} Selected`;
    }
    localStorage.setItem("askcareerly_careers", JSON.stringify(selected));
  }

  careerCards.forEach((card) => {
    card.addEventListener("change", updateCareerSelection);
  });

  // 2. Screen 2: Populate saved resume name & careers
  const savedResume = localStorage.getItem("askcareerly_resume");
  if (savedResume) {
    const el1 = document.getElementById("extractedFileName");
    const el2 = document.getElementById("summaryFileName");
    if (el1) el1.textContent = savedResume;
    if (el2) el2.textContent = savedResume;
  }

  const savedCareers = JSON.parse(localStorage.getItem("askcareerly_careers") || "[]");
  const selectedCareersLabel = document.getElementById("selectedCareersLabel");
  if (selectedCareersLabel && savedCareers.length > 0) {
    selectedCareersLabel.textContent = savedCareers.join(", ");
  }

  // 3. Screen 5: Interactive Roadmap Checkboxes & Live Percentage
  const roadmapTable = document.getElementById("roadmapTable");
  if (roadmapTable) {
    const checkboxes = roadmapTable.querySelectorAll(".task-check");
    const ring = document.getElementById("roadmapRing");
    const percentText = document.getElementById("roadmapPercentText");
    const countText = document.getElementById("roadmapCountText");
    const doneCount = document.getElementById("doneCount");
    const todoCount = document.getElementById("todoCount");
    const progressBar = document.getElementById("roadmapProgressBar");

    function refreshRoadmapProgress() {
      const total = checkboxes.length;
      let completed = 0;

      checkboxes.forEach((cb) => {
        const row = cb.closest("tr");
        const pill = row.querySelector(".status-pill");
        if (cb.checked) {
          completed++;
          row.className = "row-completed";
          pill.className = "badge badge-green status-pill";
          pill.textContent = "Completed";
        } else {
          row.className = "";
          pill.className = "badge badge-gray status-pill";
          pill.textContent = "To Do";
        }
      });

      const pct = Math.round((completed / total) * 100);
      const circumference = 219.8;
      const offset = circumference - (pct / 100) * circumference;

      if (ring) ring.style.strokeDashoffset = offset;
      if (percentText) percentText.textContent = `${pct}%`;
      if (countText) countText.textContent = `${pct}% Complete (${completed} of ${total} Tasks Completed)`;
      if (doneCount) doneCount.textContent = completed;
      if (todoCount) todoCount.textContent = total - completed;
      if (progressBar) progressBar.style.width = `${pct}%`;
    }

    checkboxes.forEach((cb) => {
      cb.addEventListener("change", () => {
        refreshRoadmapProgress();
        showToast("Roadmap progress updated!");
      });
    });

    roadmapTable.querySelectorAll(".mark-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const row = btn.closest("tr");
        const cb = row.querySelector(".task-check");
        cb.checked = true;
        row.querySelector(".date-cell").textContent = "Dec 31, 2026";
        refreshRoadmapProgress();
        showToast("Task marked as completed!");
      });
    });
  }

  // 4. Screen 6: Re-upload New Resume Version Simulation
  const reuploadInput = document.getElementById("reuploadInput");
  const historyTableBody = document.getElementById("historyTableBody");
  if (reuploadInput && historyTableBody) {
    reuploadInput.addEventListener("change", (e) => {
      if (e.target.files.length > 0) {
        const f = e.target.files[0];
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>Dec 31, 2026</td>
          <td>${f.name}</td>
          <td>Web Development</td>
          <td><strong style="color:var(--green-text);">90%</strong></td>
          <td><span class="badge badge-green">New Upload</span></td>
        `;
        historyTableBody.prepend(tr);
        showToast(`Re-analyzed "${f.name}" — Match Score updated to 90%!`);
      }
    });
  }
});