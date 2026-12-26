import lockPageScroll from './lockPageScroll.js';

export default function initTicketDialog(root) {
    const dialog = root.querySelector('#my-tickets');
    if (!dialog) return;

    const panel = dialog.querySelector('.ticket-dialog__panel');
    const list = panel.querySelector('ul');
    const close = dialog.querySelector('.ticket-dialog__close');
    let unlock;
    let pressedBackdrop = false;
    let touchStart;

    function updateFade() {
        list.parentElement.classList.toggle('has-more', list.scrollTop + list.clientHeight < list.scrollHeight - 1);
    }

    for (const button of root.querySelectorAll('[aria-controls="my-tickets"]')) {
        button.addEventListener('click', () => {
            dialog.showModal();
            unlock ??= lockPageScroll();
            panel.scrollTop = list.scrollTop = 0;
            updateFade();
        });
    }

    list.addEventListener('scroll', updateFade);
    new ResizeObserver(updateFade).observe(list);
    dialog.addEventListener('close', () => {
        if (dialog.open) return;
        unlock?.();
        unlock = undefined;
    });
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('pointerdown', event => {
        pressedBackdrop = event.target === dialog;
    });
    dialog.addEventListener('click', event => {
        if (pressedBackdrop && event.target === dialog) dialog.close();
    });

    // The mobile grabber and heading can be pulled down without affecting list scrolling.
    for (const handle of [close, panel.querySelector('header')]) {
        handle.addEventListener('touchstart', event => {
            touchStart = event.touches.length === 1 ? event.touches[0].clientY : undefined;
        }, { passive: true });
        handle.addEventListener('touchend', event => {
            if (event.changedTouches[0].clientY - touchStart > 50) dialog.close();
        });
    }

    for (const win of panel.querySelectorAll('[aria-controls]')) {
        const row = root.querySelector('#' + win.getAttribute('aria-controls'));
        win.addEventListener('click', () => {
            // Wait for the dialog to restore page scrolling before moving to the prize.
            dialog.addEventListener('close', () => {
                if (dialog.open) return;
                row.open = true;
                row.querySelector('summary').focus({ preventScroll: true });
                row.scrollIntoView({
                    block: 'center',
                    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
                });
            }, { once: true });
            dialog.close();
        });
    }
}
