
window.addEventListener("scroll", function () {
    document.querySelectorAll("section").forEach(section => {
        if (section.getBoundingClientRect().top < window.innerHeight - 100) {
            section.classList.add("visible");
        }
    });
});
