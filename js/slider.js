export function initSlider(sliderEl) {
    let isDown = false;
    let startX;
    let scrollLeft;

    if (!sliderEl) return;

    sliderEl.addEventListener('mousedown', (e) => {
        isDown = true;
        startX = e.pageX - sliderEl.offsetLeft;
        scrollLeft = sliderEl.scrollLeft;
    });

    sliderEl.addEventListener('mouseleave', () => { isDown = false; });
    sliderEl.addEventListener('mouseup', () => { isDown = false; });
    
    sliderEl.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - sliderEl.offsetLeft;
        const walk = (x - startX) * 2; 
        sliderEl.scrollLeft = scrollLeft - walk;
    });
}
