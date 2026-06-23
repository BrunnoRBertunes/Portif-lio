const printButton = document.querySelector('#print-resume');

printButton?.addEventListener('click', () => window.print());

document.querySelectorAll('[data-current-year]').forEach((element) => {
    element.textContent = new Date().getFullYear();
});
