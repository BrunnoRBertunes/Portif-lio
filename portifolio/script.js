const header = document.querySelector('.header');
const menu = document.querySelector('.menu');
const menuToggle = document.querySelector('.menu-toggle');
const menuLinks = document.querySelectorAll('.menu a[href^="#"]');
const sections = document.querySelectorAll('main section[id]');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function setMenu(open) {
    menu.classList.toggle('open', open);
    menuToggle.classList.toggle('active', open);
    header.classList.toggle('menu-active', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.classList.toggle('menu-open', open);
}

menuToggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menuLinks.forEach((link) => link.addEventListener('click', () => setMenu(false)));

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenu(false);
});

window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

const revealElements = document.querySelectorAll('.reveal');

if (reduceMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((element) => element.classList.add('visible'));
} else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.12 });

    revealElements.forEach((element) => revealObserver.observe(element));
}

const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        menuLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
        });
    });
}, { rootMargin: '-35% 0px -55%', threshold: 0 });

sections.forEach((section) => sectionObserver.observe(section));

const typingElement = document.querySelector('.typing');
const typingText = typingElement?.dataset.text ?? '';

if (typingElement && !reduceMotion) {
    typingElement.textContent = '';
    [...typingText].forEach((character, index) => {
        window.setTimeout(() => {
            typingElement.textContent += character;
        }, 55 * index + 350);
    });
}

document.querySelector('#current-year').textContent = new Date().getFullYear();

const contactForm = document.querySelector('#contact-form');
const deliveryOptions = document.querySelector('#delivery-options');
const gmailLink = document.querySelector('#gmail-link');
const mailtoLink = document.querySelector('#mailto-link');
const copyMessageButton = document.querySelector('#copy-message');
const deliveryStatus = document.querySelector('#delivery-status');
let preparedMessage = '';

contactForm?.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!contactForm.reportValidity()) return;

    const formData = new FormData(contactForm);
    const name = formData.get('name').trim();
    const email = formData.get('email').trim();
    const subject = formData.get('subject').trim();
    const message = formData.get('message').trim();
    const body = `Olá, Brunno!\n\n${message}\n\n— ${name}\n${email}`;
    const mailto = `mailto:brunnorabelob@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=brunnorabelob@gmail.com&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    preparedMessage = `Para: brunnorabelob@gmail.com\nAssunto: ${subject}\n\n${body}`;
    gmailLink.href = gmail;
    mailtoLink.href = mailto;
    deliveryOptions.hidden = false;
    deliveryStatus.textContent = 'Mensagem pronta. Escolha como deseja continuar:';
    gmailLink.focus();
    deliveryOptions.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
});

copyMessageButton?.addEventListener('click', async () => {
    if (!preparedMessage) return;

    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(preparedMessage);
        } else {
            const temporaryField = document.createElement('textarea');
            temporaryField.value = preparedMessage;
            temporaryField.setAttribute('readonly', '');
            temporaryField.style.position = 'fixed';
            temporaryField.style.opacity = '0';
            document.body.appendChild(temporaryField);
            temporaryField.select();
            document.execCommand('copy');
            temporaryField.remove();
        }

        deliveryStatus.textContent = 'Mensagem copiada! Agora é só colar no e-mail ou mensageiro que preferir.';
    } catch {
        deliveryStatus.textContent = 'Não foi possível copiar automaticamente. Use uma das opções de e-mail acima.';
    }
});
