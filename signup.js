// Email capture -> the same Supabase edge function the iOS app posts to.
// Deliberately vendor-neutral: addresses land in our own table first, so the
// list survives any future change of email provider. Kit (or whoever) gets
// wired in server-side later without touching this file.
(function () {
  var ENDPOINT = "https://tcfgrznqfmrmpnbcclnw.supabase.co/functions/v1/email-signup";

  function init(form) {
    var input = form.querySelector('input[type="email"]');
    var button = form.querySelector('button');
    var status = form.querySelector('[data-signup-status]');
    var source = form.getAttribute ("data-source") || "website";

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = (input.value || "").trim();
      if (!email) { return; }

      button.disabled = true;
      var original = button.textContent;
      button.textContent = "…";
      status.textContent = "";
      status.className = "signup-status";

      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, source: source })
      })
        .then(function (r) { return r.json().then(function (b) { return { ok: r.ok, body: b }; }); })
        .then(function (res) {
          if (res.ok) {
            form.reset();
            status.textContent = "You're on the list.";
            status.className = "signup-status ok";
          } else {
            status.textContent = (res.body && res.body.error === "invalid email")
              ? "That email doesn't look right."
              : "Something went wrong. Try again?";
            status.className = "signup-status err";
          }
        })
        .catch(function () {
          status.textContent = "Couldn't reach the server. Try again?";
          status.className = "signup-status err";
        })
        .then(function () {
          button.disabled = false;
          button.textContent = original;
        });
    });
  }

  document.querySelectorAll("form[data-signup]").forEach(init);
})();
