(function () {
  var sections = document.querySelectorAll("main section[id]");
  var navLinks = document.querySelectorAll(".nav-link");

  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    sections.forEach(function (section) {
      revealObserver.observe(section);
    });

    var spyObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var link = document.querySelector(
            '.nav-link[data-nav="' + entry.target.id + '"]'
          );
          if (!link) return;
          if (entry.isIntersecting) {
            navLinks.forEach(function (l) { l.classList.remove("active"); });
            link.classList.add("active");
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach(function (section) {
      spyObserver.observe(section);
    });
  } else {
    sections.forEach(function (section) {
      section.classList.add("in-view");
    });
  }

  var form = document.getElementById("contact-form");
  if (!form) return;

  var errorEl = form.querySelector(".form-error");
  var submitButton = form.querySelector(".submit-button");
  var successEl = document.querySelector(".form-success");

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    errorEl.textContent = "";

    var data = {
      name: form.elements.name.value,
      email: form.elements.email.value,
      subject: form.elements.subject.value,
      message: form.elements.message.value,
      company_website: form.elements.company_website.value,
    };

    submitButton.disabled = true;

    fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
      .then(function (response) {
        return response.json().then(function (body) {
          return { ok: response.ok, body: body };
        });
      })
      .then(function (result) {
        if (!result.ok) {
          throw new Error(result.body && result.body.error ? result.body.error : "Something went wrong.");
        }
        form.hidden = true;
        successEl.hidden = false;
        requestAnimationFrame(function () {
          successEl.classList.add("visible");
        });
      })
      .catch(function (err) {
        errorEl.textContent = err.message || "Something went wrong. Please try again.";
      })
      .finally(function () {
        submitButton.disabled = false;
      });
  });
})();
