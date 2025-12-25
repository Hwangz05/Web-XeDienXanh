// Intersection Observer for scroll animations
const observeElements = () => {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    },
    {
      threshold: 0.1,
    }
  );

  document.querySelectorAll(".news-card, .tech-item").forEach((element) => {
    observer.observe(element);
  });
};

// Counter animation
const animateCounters = () => {
  const counters = document.querySelectorAll(".counter");
  const speed = 200;

  counters.forEach((counter) => {
    const updateCount = () => {
      const target = parseInt(counter.getAttribute("data-target"));
      const count = parseInt(counter.innerText);
      const increment = target / speed;

      if (count < target) {
        counter.innerText = Math.ceil(count + increment);
        setTimeout(updateCount, 1);
      } else {
        counter.innerText = target;
      }
    };
    updateCount();
  });
};

// Progress bar update
const updateProgressBar = () => {
  const progressBar = document.querySelector(".progress-bar");
  const totalScroll =
    document.documentElement.scrollHeight - window.innerHeight;
  const progress = (window.pageYOffset / totalScroll) * 100;
  progressBar.style.width = `${progress}%`;
};

// Back to top button
const handleBackToTop = () => {
  const backToTop = document.querySelector(".back-to-top");
  const scrollTrigger = 300;

  window.addEventListener("scroll", () => {
    if (window.pageYOffset > scrollTrigger) {
      backToTop.classList.add("show");
    } else {
      backToTop.classList.remove("show");
    }
  });

  backToTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });
};

// Active tab handling
const handleActiveTabs = () => {
  const tabs = document.querySelectorAll(".tab");
  tabs.forEach((tab) => {
    tab.addEventListener("click", (e) => {
      e.preventDefault();
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
    });
  });
};

// Newsletter form handling
const handleNewsletterSubmit = () => {
  const form = document.querySelector(".newsletter-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = form.querySelector("input");
      const button = form.querySelector("button");

      if (validateEmail(input.value)) {
        // Success animation
        button.innerHTML = '<i class="fas fa-check"></i> Đã đăng ký';
        button.style.backgroundColor = "#4CAF50";
        button.style.color = "white";

        setTimeout(() => {
          button.innerHTML = "Đăng ký ngay";
          button.style.backgroundColor = "";
          button.style.color = "";
          input.value = "";
        }, 2000);
      } else {
        // Error animation
        input.style.borderColor = "#ff4444";
        setTimeout(() => {
          input.style.borderColor = "";
        }, 2000);
      }
    });
  }
};

// Email validation
const validateEmail = (email) => {
  return email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
};

// Smooth scroll for anchor links
const initSmoothScroll = () => {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute("href"));
      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
        });
      }
    });
  });
};

// Initialize all functions
document.addEventListener("DOMContentLoaded", () => {
  observeElements();
  animateCounters();
  handleBackToTop();
  handleActiveTabs();
  handleNewsletterSubmit();
  initSmoothScroll();
});

// Update progress bar on scroll
window.addEventListener("scroll", () => {
  updateProgressBar();
});
