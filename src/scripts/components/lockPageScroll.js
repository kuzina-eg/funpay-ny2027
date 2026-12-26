export default function lockPageScroll() {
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
