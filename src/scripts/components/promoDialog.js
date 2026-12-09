const cardPositions = ['before', 'previous', 'current', 'next', 'after'];

function lockPageScroll() {
    const page = document.documentElement;
    const style = page.style;
    const changes = [['overflow-x', 'hidden'], ['overflow-y', 'hidden']];
    if (window.innerWidth > page.clientWidth && getComputedStyle(page).scrollbarGutter === 'auto') {
        changes.push(['scrollbar-gutter', 'stable']);
    }

    const previous = changes.map(([property]) => [style.getPropertyValue(property), style.getPropertyPriority(property)]);
    for (const [property, value] of changes) style.setProperty(property, value, 'important');

    return () => {
        changes.forEach(([property, value], index) => {
            if (style.getPropertyValue(property) === value && style.getPropertyPriority(property) === 'important') {
                style.setProperty(property, ...previous[index]);
            }
        });
    };
}

export default function initPromoDialog(root, openCampaignTab) {
    const dialog = root.querySelector('[data-promo-dialog]');
    if (!dialog) return;

    const track = dialog.querySelector('[data-dialog-track]');
    const closeButton = dialog.querySelector('[data-dialog-close]');
    const status = dialog.querySelector('[data-dialog-status]');
    const media = dialog.querySelector('[data-dialog-media]');
    const mediaTitle = media.querySelector('[data-dialog-media-title]');
    const mediaContent = media.querySelector('[data-dialog-media-content]');
    const videoLink = media.querySelector('[data-dialog-video-link]');
    const arrows = [...dialog.querySelectorAll('[data-dialog-step]')];
    const templates = [...root.querySelectorAll('[data-dialog-template="prize"]')];
    const mobile = window.matchMedia('(max-width: 680px)');

    let cards = [];
    let currentIndex = 0;
    let opener;
    let gesture;
    let ignoreClick = false;
    let pressedBackdrop = false;
    let unlockPageScroll;
    let nextTab;

    function updateScrollArea(copy) {
        const scrollable = copy.scrollHeight > copy.clientHeight + 1;
        const hasMoreCopy = copy.scrollTop + copy.clientHeight < copy.scrollHeight - 1;
        copy.tabIndex = scrollable ? 0 : -1;
        copy.classList.toggle('has-more-copy', hasMoreCopy);
    }

    const resizeObserver = new ResizeObserver((entries) => {
        for (const { target } of entries) updateScrollArea(target);
    });

    function showCard(index) {
        const currentCard = cards[index];
        if (!currentCard || dialog.classList.contains('is-closing')) return;

        const focused = document.activeElement;
        currentIndex = index;
        for (const [position, card] of cards.entries()) {
            const offset = Math.max(-2, Math.min(2, position - index));
            const active = offset === 0;
            card.dataset.position = cardPositions[offset + 2];
            card.firstElementChild.inert = !active;
            card.querySelector('h2').id = active ? 'promo-dialog-title' : '';
        }

        for (const arrow of arrows) {
            arrow.disabled = !cards[index + Number(arrow.dataset.dialogStep)];
        }

        resizeObserver.disconnect();
        const scrollArea = currentCard.querySelector('[data-dialog-scroll]');
        if (scrollArea) resizeObserver.observe(scrollArea);

        if (dialog.open) {
            status.textContent = currentCard.querySelector('h2').textContent;
            if ((track.contains(focused) && !currentCard.contains(focused)) || (arrows.includes(focused) && focused.disabled)) {
                closeButton.focus({ preventScroll: true });
            }
        }
    }

    function step(direction) {
        showCard(currentIndex + direction);
    }

    function showMedia(trigger, kind) {
        const title = trigger.dataset.mediaTitle;
        const isVideo = kind === 'video';
        const element = document.createElement(isVideo ? 'iframe' : 'img');

        mediaTitle.textContent = title;
        videoLink.hidden = !isVideo;
        if (isVideo) {
            const url = new URL(`https://www.youtube.com/embed/${trigger.dataset.videoId}`);
            url.searchParams.set('autoplay', '1');
            url.searchParams.set('playsinline', '1');
            if (trigger.dataset.videoStart) url.searchParams.set('start', trigger.dataset.videoStart);

            element.title = title;
            element.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
            element.allowFullscreen = true;
            element.referrerPolicy = 'strict-origin-when-cross-origin';
            element.src = url.href;
            videoLink.href = trigger.href;
        } else {
            element.alt = title;
            element.src = trigger.href;
        }
        mediaContent.replaceChildren(element);
    }

    function open(trigger) {
        if (dialog.open || opener) return;

        const kind = trigger.dataset.openMedia ?? 'prize';
        const isPrize = kind === 'prize';
        const index = isPrize ? templates.findIndex((template) => template.dataset.dialogIndex === trigger.dataset.openPrize) : -1;
        if (isPrize && index < 0) return;

        opener = trigger;
        pressedBackdrop = false;
        ignoreClick = false;
        status.textContent = '';
        dialog.dataset.kind = kind;
        dialog.setAttribute('aria-labelledby', isPrize ? 'promo-dialog-title' : mediaTitle.id);
        track.hidden = !isPrize;
        media.hidden = isPrize;
        for (const arrow of arrows) arrow.hidden = !isPrize;

        if (isPrize) {
            cards = templates.map((template) => {
                const card = document.createElement('div');
                card.className = 'promo-dialog__card';
                card.dataset.dialogIndex = template.dataset.dialogIndex;
                card.append(template.content.cloneNode(true));
                return card;
            });
            track.replaceChildren(...cards);
            showCard(index);
        } else {
            showMedia(trigger, kind);
        }

        dialog.showModal();
        unlockPageScroll = lockPageScroll();
        // Establish the transparent state before starting the transition.
        dialog.getBoundingClientRect();
        dialog.classList.add('is-visible');
    }

    function close(tab) {
        if (!dialog.open || dialog.classList.contains('is-closing')) return;

        nextTab = tab;
        dialog.classList.add('is-closing');
        dialog.classList.remove('is-visible');
        const fade = dialog.getAnimations().find((animation) => animation.transitionProperty === 'opacity');
        if (fade) {
            const finish = () => dialog.close();
            fade.finished.then(finish, finish);
        } else {
            dialog.close();
        }
    }

    root.addEventListener('click', (event) => {
        const trigger = event.target.closest('[data-open-prize], [data-open-media]');
        if (!trigger || event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        open(trigger);
    });

    dialog.addEventListener('click', (event) => {
        if ((ignoreClick && event.detail !== 0) || dialog.classList.contains('is-closing')) {
            // A touch sequence can produce a click after its pointerup.
            ignoreClick = false;
            event.preventDefault();
            return;
        }

        const target = event.target;
        if ((target === dialog && pressedBackdrop) || target.closest('[data-dialog-close]')) {
            close();
            return;
        }

        const tab = target.closest('[data-dialog-tab]');
        if (tab) {
            event.preventDefault();
            close(tab.dataset.dialogTab);
            return;
        }

        const arrow = target.closest('[data-dialog-step]');
        if (arrow) {
            step(Number(arrow.dataset.dialogStep));
            return;
        }

        const card = target.closest('[data-dialog-index]');
        if (card && ['previous', 'next'].includes(card.dataset.position)) {
            step(card.dataset.position === 'previous' ? -1 : 1);
        }
    });

    dialog.addEventListener('cancel', (event) => {
        event.preventDefault();
        close();
    });
    dialog.addEventListener('close', () => {
        if (dialog.open) return;
        dialog.classList.remove('is-closing', 'is-visible');
        resizeObserver.disconnect();
        track.replaceChildren();
        mediaContent.replaceChildren();
        cards = [];
        gesture = undefined;
        unlockPageScroll?.();
        unlockPageScroll = undefined;
        if (nextTab) openCampaignTab(nextTab);
        else opener?.focus({ preventScroll: true });
        nextTab = undefined;
        opener = undefined;
    });

    dialog.addEventListener('keydown', (event) => {
        if (dialog.dataset.kind === 'prize' && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
            event.preventDefault();
            step(event.key === 'ArrowLeft' ? -1 : 1);
        }
    });

    dialog.addEventListener('scroll', (event) => {
        if (event.target.matches?.('[data-dialog-scroll]')) updateScrollArea(event.target);
    }, { capture: true, passive: true });

    dialog.addEventListener('pointerdown', (event) => {
        pressedBackdrop = event.target === dialog;
        ignoreClick = false;
        if (dialog.dataset.kind !== 'prize' || event.pointerType !== 'touch' || !event.isPrimary) return;

        const control = event.target.closest('button, a, input');
        if (control && control !== closeButton) return;

        gesture = {
            pointerId: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            canDismiss: !event.target.closest('[data-dialog-scroll]'),
        };
    });

    dialog.addEventListener('pointerup', (event) => {
        if (gesture?.pointerId !== event.pointerId) return;

        const { x, y, canDismiss } = gesture;
        gesture = undefined;
        const horizontal = event.clientX - x;
        const vertical = event.clientY - y;
        if (Math.abs(horizontal) > 45 && Math.abs(horizontal) > Math.abs(vertical) * 1.3) {
            ignoreClick = true;
            step(horizontal > 0 ? -1 : 1);
        } else if (canDismiss && mobile.matches && vertical > 65 && vertical > Math.abs(horizontal) * 1.3) {
            ignoreClick = true;
            close();
        }
    });

    dialog.addEventListener('pointercancel', (event) => {
        if (gesture?.pointerId === event.pointerId) gesture = undefined;
    });
}
