window.addEventListener('DOMContentLoaded', () => {
    slidersInit()
})

function slidersInit() {
    const sliders = document.querySelectorAll('[data-js="slider"]');

    if(sliders.length < 1) return

    sliders.forEach(slider => {
        
        const sliderWrapper = slider.querySelector('[data-js="sliderWrapper"]');
        const sliderList = slider.querySelector('[data-js="sliderList"]');
        const slidesList = slider.querySelectorAll('[data-js="sliderSlide"]');
        const sliderType = slider.dataset.type
        const sliderControls = slider.querySelector('[data-js="sliderControls"]');
        let prev = false;
        let next = false;
        let pagination = false;
        let paginationType = false;
        let bulletsList = [];

        if(sliderControls) {
            prev = sliderControls.querySelector('[data-js="sliderPrev"]')
            next = sliderControls.querySelector('[data-js="sliderNext"]')
            pagination = sliderControls.querySelector('[data-js="sliderPagination"]')
            paginationType = pagination.dataset.type

            if(paginationType == 'bullets') {
                for(let i = 0; i < slidesList.length; i++) {
                    const bullet = document.createElement('span');
                    bullet.classList.add('slider__bullet');

                    if(i == 0) {
                        bullet.classList.add('active')
                    }

                    pagination.appendChild(bullet)
                    bulletsList.push(bullet)
                }
            }

        }

        const ww = window.innerWidth
        const slidesGap = ww > 1023 ? 20 : 10
        const slidesPerView = ww > 767 ? 3 : 1;
        
        if(sliderType == 'members' || (sliderType == 'transform' && ww < 768)) {
            const sliderWrapperWidth = sliderWrapper.offsetWidth 
            const slideWidth = (sliderWrapperWidth - slidesGap * (slidesPerView - 1)) / slidesPerView
            let step = slideWidth + slidesGap
            
            slidesList.forEach((slide, index) => {
                slide.style.width = slideWidth + 'px';
                slide.setAttribute('data-index', index)

                if(index != slidesList.length - 1) {
                    slide.style.marginRight = slidesGap + 'px'
                }
            })

            const sliderScrollWidth = sliderWrapper.scrollWidth
            const isActive = sliderWrapperWidth + slidesGap < sliderScrollWidth ? true : false
            
            if(isActive) {
                const maxLeftPosition = sliderScrollWidth - sliderWrapperWidth
                let autoplayInterval = false

                currentPosition(sliderWrapperWidth, sliderScrollWidth, step)

                if(prev) {
                    prev.addEventListener('click', function(e) {
                        e.preventDefault()
                        e.stopPropagation()
                        
                        let currentLeft = parseInt(window.getComputedStyle(sliderList).left) 
                        let targetLeft = currentLeft + step;

                        if(targetLeft > 0) {
                            targetLeft = 0
                        }

                        if(sliderType == 'members') {
                            window.clearInterval(autoplayInterval)
                            autoplay()
                        }

                        slideChange(this, currentLeft, targetLeft, sliderWrapperWidth, sliderScrollWidth, step)
                    })
                }

                if(next) {
                    next.addEventListener('click', function(e) {
                        e.preventDefault()
                        e.stopPropagation()
                        
                        let currentLeft = parseInt(window.getComputedStyle(sliderList).left); 
                        let targetLeft = currentLeft - step;

                        if(targetLeft < -maxLeftPosition) {
                            targetLeft = -maxLeftPosition
                        }

                        if(sliderType == 'members') {
                            window.clearInterval(autoplayInterval)
                            autoplay()
                        }

                        slideChange(this, currentLeft, targetLeft, sliderWrapperWidth, sliderScrollWidth, step)

                    })
                }

                
                if(sliderType == 'members' && next) {
                    autoplay()
                }

                function autoplay() {                       
                    autoplayInterval = setInterval(() => {
                        let currentLeft = parseInt(window.getComputedStyle(sliderList).left); 
                        let targetLeft = currentLeft - step;
    
                        if(targetLeft < -maxLeftPosition) {
                            targetLeft = -maxLeftPosition
                        }
    
                        slideChange(false, currentLeft, targetLeft, sliderWrapperWidth, sliderScrollWidth, step)
                    }, 4000)
                }
            }


        }

        function currentPosition(width, scrollWidth, step) {
            let position = Math.abs(parseInt(window.getComputedStyle(sliderList).left));
            let activeSlide = Math.round((width + position) / step);

            if(sliderControls && sliderType != 'members') {
                if(position == 0) {
                    prev.classList.add('disabled')
                    next.classList.remove('disabled')
                }else if(position > 0 && position < scrollWidth - width) {
                    prev.classList.remove('disabled')
                    next.classList.remove('disabled')
                } else if(position >= scrollWidth - width) {
                    prev.classList.remove('disabled')
                    next.classList.add('disabled')
                }
            }

            if(pagination) {

                if(paginationType == "counter") {
                    pagination.innerHTML = `${activeSlide}<span> / ${slidesList.length}</span>`
                }

                if(paginationType == "bullets") {
                    bulletsList.forEach((bullet, index) => {
                        if(index === activeSlide - 1) {
                            bullet.classList.add('active')
                        } else {
                            bullet.classList.remove('active')
                        }
                    })
                }
            }
        }

        function slideChange(btn, start, end, width, scrollWidth, step) {
            if(btn) {
                btn.classList.add('frozen')
            }

            let slideStep = 5

            if(start == end && sliderType == 'members') {
                end = start == 0 ? width - scrollWidth : 0
                slideStep = 50
            }

            let directionNext = start > end ? true : false
            let nextPosition = end

            
            if(directionNext) {
                nextPosition = start - slideStep > end ? start - slideStep : end
            } else {
                nextPosition = start + slideStep < end ? start + slideStep : end
            }

            let changeInterval = setInterval(() => {
                sliderList.style.left = nextPosition + 'px'

                if(nextPosition == end) {
                    clearInterval(changeInterval)
                    currentPosition(width, scrollWidth, step)
                    if(btn) {
                        btn.classList.remove('frozen')
                    }
                }

                if(directionNext) {
                    nextPosition = nextPosition - slideStep > end ? nextPosition - slideStep : end
                } else {
                    nextPosition = nextPosition + slideStep < end ? nextPosition + slideStep : end
                }

            }, 1)

        }

    })
}