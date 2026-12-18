async function fetchJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed to load ${path}`);
  return res.json();
}

async function initPortfolio() {
  document.getElementById('year').textContent = new Date().getFullYear();

  try {
    const [profile, projects, certs] = await Promise.all([
      fetchJSON('data/profile.json'),
      fetchJSON('data/projects.json'),
      fetchJSON('data/certs.json')
    ]);

    // Profile & Avatar
    document.getElementById('profile-name').textContent = profile.name;
    document.getElementById('footer-name').textContent = profile.name;
    document.getElementById('profile-role').textContent = profile.role;
    document.getElementById('profile-bio').textContent = profile.bio;

    const avatarImg = document.getElementById('profile-avatar');
    const avatarFallback = document.getElementById('avatar-fallback');
    if (profile.avatar) {
      avatarImg.src = profile.avatar;
      avatarImg.onerror = () => {
        avatarImg.style.display = 'none';
        avatarFallback.style.display = 'flex';
      };
    }

    const edu = profile.education;
    document.getElementById('education-box').innerHTML = `
      <i class="fa-solid fa-graduation-cap edu-icon"></i>
      <div>
        <strong>${edu.degree}</strong> (${edu.year})<br />
        <span>${edu.school} &mdash; ${edu.college}</span>
      </div>
    `;

    // Resume Button
    const resumeBtn = document.getElementById('resume-btn');
    if (resumeBtn && profile.resume) {
      resumeBtn.href = profile.resume;
      resumeBtn.style.display = 'inline-flex';
    }

    // Skills Cards with Category & Skill Icons
    document.getElementById('skills-grid').innerHTML = profile.skills
      .map(group => `
        <article class="card">
          <div class="card-header">
            <span class="card-icon"><i class="${group.icon}"></i></span>
            <h3>${group.category}</h3>
          </div>
          <div class="tags">
            ${group.items.map(item => `
              <span class="tag tag-icon">
                <i class="${item.icon}"></i>
                ${item.name}
              </span>
            `).join('')}
          </div>
        </article>
      `)
      .join('');

    // Projects Cards with Icons
    document.getElementById('projects-grid').innerHTML = projects
      .map(p => `
        <article class="card">
          <div class="card-header">
            <span class="card-icon"><i class="${p.icon || 'fa-solid fa-code'}"></i></span>
            <h3>${p.title}</h3>
          </div>
          <p>${p.description}</p>
          <div class="tags">
            ${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}
          </div>
          <a class="card-link" href="${p.url}" target="_blank" rel="noopener">
            <i class="fa-brands fa-github"></i> View on GitHub →
          </a>
        </article>
      `)
      .join('');

    // Certifications Cards with Icon + Photo + Lightbox
    document.getElementById('certs-grid').innerHTML = certs
      .map(c => `
        <article class="card cert-card">
          ${c.image ? `
            <div class="cert-img-wrap" data-img="${c.image}" data-title="${c.title}" title="Click to view full certificate">
              <img src="${c.image}" alt="${c.title}" class="cert-img" loading="lazy" />
              <span class="cert-zoom-badge"><i class="fa-solid fa-magnifying-glass-plus"></i> View</span>
            </div>
          ` : ''}
          <div class="card-header">
            <span class="card-icon"><i class="fa-solid fa-certificate"></i></span>
            <h3>${c.title}</h3>
          </div>
          <p>${c.issuer} &bull; ${c.date}</p>
          <div class="cert-actions">
            ${c.image ? `<button type="button" class="card-link cert-view-btn" data-img="${c.image}" data-title="${c.title}"><i class="fa-solid fa-expand"></i> View Image</button>` : ''}
            ${c.url && c.url !== '#' ? `<a class="card-link" href="${c.url}" target="_blank" rel="noopener"><i class="fa-solid fa-arrow-up-right-from-square"></i> Verify</a>` : ''}
          </div>
        </article>
      `)
      .join('');

    // Lightbox logic
    const modal = document.getElementById('cert-modal');
    const modalImg = document.getElementById('modal-img');
    const modalCaption = document.getElementById('modal-caption');
    const modalClose = document.getElementById('modal-close');

    const openModal = (src, title) => {
      modalImg.src = src;
      modalCaption.textContent = title;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };

    const closeModal = () => {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    document.querySelectorAll('.cert-img-wrap, .cert-view-btn').forEach(el => {
      el.addEventListener('click', () => openModal(el.dataset.img, el.dataset.title));
    });

    modalClose?.addEventListener('click', closeModal);
    modal?.addEventListener('click', e => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
    });

    // Experience Cards with Icons
    document.getElementById('experience-grid').innerHTML = profile.experience
      .map(exp => `
        <article class="card">
          <div class="card-header">
            <span class="card-icon"><i class="${exp.icon || 'fa-solid fa-briefcase'}"></i></span>
            <h3>${exp.organization} — ${exp.role}</h3>
          </div>
          <p>${exp.description}</p>
        </article>
      `)
      .join('');

    // Strengths & Interests with Icons
    document.getElementById('strengths-tags').innerHTML = profile.strengths
      .map(s => `<span class="tag tag-icon"><i class="${s.icon}"></i> ${s.name}</span>`).join('');
    document.getElementById('interests-tags').innerHTML = profile.interests
      .map(i => `<span class="tag tag-icon"><i class="${i.icon}"></i> ${i.name}</span>`).join('');

    // Contact Links with Icons
    document.getElementById('contact-links').innerHTML = profile.contact
      .map(c => `<a href="${c.url}" target="_blank" rel="noopener"><i class="${c.icon}"></i> ${c.label}</a>`)
      .join('');
  } catch (err) {
    console.error('Error loading portfolio data:', err);
  }
}

document.addEventListener('DOMContentLoaded', initPortfolio);

/* Copy Email, Scroll-to-Top & Active Nav Highlight */
document.addEventListener("DOMContentLoaded", () => {
  // 1. Copy Email button
  const copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = "joshhakkemallawan1@gmail.com";
      try {
        await navigator.clipboard.writeText(email);
      } catch {
        const temp = document.createElement("textarea");
        temp.value = email;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }
      const label = copyBtn.querySelector("span");
      const icon = copyBtn.querySelector("i");
      copyBtn.classList.add("copied");
      if (label) label.textContent = "Copied!";
      if (icon) icon.className = "fa-solid fa-check";
      setTimeout(() => {
        copyBtn.classList.remove("copied");
        if (label) label.textContent = "Copy";
        if (icon) icon.className = "fa-regular fa-copy";
      }, 2000);
    });
  }

  // 2. Scroll-to-Top button
  const scrollBtn = document.getElementById("scroll-top-btn");
  if (scrollBtn) {
    const toggleScrollBtn = () => {
      scrollBtn.classList.toggle("visible", window.scrollY > 350);
    };
    window.addEventListener("scroll", toggleScrollBtn, { passive: true });
    toggleScrollBtn();
    scrollBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // 3. Active Nav Highlight on scroll
  const navLinks = document.querySelectorAll('header nav a[href^="#"], .nav-links a[href^="#"]');
  const sections = [...navLinks]
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (navLinks.length && sections.length) {
    const updateActiveNav = () => {
      const scrollPos = window.scrollY + 140;
      let currentId = sections[0].id;
      for (const sec of sections) {
        if (sec.offsetTop <= scrollPos) currentId = sec.id;
      }
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
      });
    };
    window.addEventListener("scroll", updateActiveNav, { passive: true });
    updateActiveNav();
  }
});
