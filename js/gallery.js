/* ===================================
   GALLERY & LIGHTBOX FUNCTIONALITY
   =================================== */

(function() {
    'use strict';

    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');

    let currentImageIndex = 0;
    const images = Array.from(galleryItems).map(item => ({
        src: item.getAttribute('data-image'),
        alt: item.querySelector('img').getAttribute('alt')
    }));

    // ===== Open Lightbox =====
    function openLightbox(index) {
        currentImageIndex = index;
        updateLightboxImage();
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent scrolling
    }

    // ===== Close Lightbox =====
    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = ''; // Restore scrolling
    }

    // ===== Update Lightbox Image =====
    function updateLightboxImage() {
        if (images[currentImageIndex]) {
            lightboxImage.src = images[currentImageIndex].src;
            lightboxImage.alt = images[currentImageIndex].alt;
        }
    }

    // ===== Show Next Image =====
    function showNextImage() {
        currentImageIndex = (currentImageIndex + 1) % images.length;
        updateLightboxImage();
        animateImageChange();
    }

    // ===== Show Previous Image =====
    function showPrevImage() {
        currentImageIndex = (currentImageIndex - 1 + images.length) % images.length;
        updateLightboxImage();
        animateImageChange();
    }

    // ===== Animate Image Change =====
    function animateImageChange() {
        lightboxImage.style.opacity = '0';
        lightboxImage.style.transform = 'scale(0.95)';

        setTimeout(function() {
            lightboxImage.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            lightboxImage.style.opacity = '1';
            lightboxImage.style.transform = 'scale(1)';
        }, 50);
    }

    // ===== Event Listeners for Gallery Items =====
    galleryItems.forEach((item, index) => {
        item.addEventListener('click', function() {
            openLightbox(index);
        });

        // Keyboard accessibility
        item.setAttribute('tabindex', '0');
        item.setAttribute('role', 'button');
        item.setAttribute('aria-label', `View image ${index + 1}`);

        item.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openLightbox(index);
            }
        });
    });

    // ===== Event Listeners for Lightbox Controls =====
    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
    }

    if (lightboxPrev) {
        lightboxPrev.addEventListener('click', function(e) {
            e.stopPropagation();
            showPrevImage();
        });
    }

    if (lightboxNext) {
        lightboxNext.addEventListener('click', function(e) {
            e.stopPropagation();
            showNextImage();
        });
    }

    // Close lightbox when clicking on background
    if (lightbox) {
        lightbox.addEventListener('click', function(e) {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });
    }

    // ===== Keyboard Navigation =====
    document.addEventListener('keydown', function(e) {
        if (!lightbox.classList.contains('active')) return;

        switch(e.key) {
            case 'Escape':
                closeLightbox();
                break;
            case 'ArrowLeft':
                showPrevImage();
                break;
            case 'ArrowRight':
                showNextImage();
                break;
        }
    });

    // ===== Touch Swipe Support for Mobile =====
    let touchStartX = 0;
    let touchEndX = 0;

    if (lightbox) {
        lightbox.addEventListener('touchstart', function(e) {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        lightbox.addEventListener('touchend', function(e) {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }, { passive: true });
    }

    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                // Swiped left - show next
                showNextImage();
            } else {
                // Swiped right - show previous
                showPrevImage();
            }
        }
    }

    // ===== Preload Adjacent Images =====
    function preloadAdjacentImages() {
        if (!lightbox.classList.contains('active')) return;

        const prevIndex = (currentImageIndex - 1 + images.length) % images.length;
        const nextIndex = (currentImageIndex + 1) % images.length;

        [prevIndex, nextIndex].forEach(index => {
            if (images[index] && !images[index].preloaded) {
                const img = new Image();
                img.src = images[index].src;
                images[index].preloaded = true;
            }
        });
    }

    // Preload when lightbox opens and when image changes
    if (lightbox) {
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.attributeName === 'class') {
                    if (lightbox.classList.contains('active')) {
                        preloadAdjacentImages();
                    }
                }
            });
        });

        observer.observe(lightbox, { attributes: true });
    }

    // ===== Gallery Grid Animation =====
    const galleryGrid = document.querySelector('.gallery-grid');

    if (galleryGrid) {
        const gridObserver = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.querySelectorAll('.gallery-item').forEach((item, index) => {
                        setTimeout(function() {
                            item.style.opacity = '1';
                            item.style.transform = 'translateY(0)';
                        }, index * 100);
                    });
                    gridObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        galleryGrid.querySelectorAll('.gallery-item').forEach(item => {
            item.style.opacity = '0';
            item.style.transform = 'translateY(20px)';
            item.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        });

        gridObserver.observe(galleryGrid);
    }

    // ===== Image Counter Display =====
    function createImageCounter() {
        const counter = document.createElement('div');
        counter.className = 'lightbox-counter';
        counter.style.cssText = `
            position: fixed;
            top: 2rem;
            left: 50%;
            transform: translateX(-50%);
            color: white;
            font-size: 1rem;
            font-weight: 600;
            background: rgba(0, 0, 0, 0.5);
            padding: 0.5rem 1rem;
            border-radius: 20px;
            z-index: 2001;
            backdrop-filter: blur(5px);
        `;
        lightbox.appendChild(counter);
        return counter;
    }

    const imageCounter = createImageCounter();

    function updateImageCounter() {
        if (imageCounter && images.length > 0) {
            imageCounter.textContent = `${currentImageIndex + 1} / ${images.length}`;
        }
    }

    // Update counter when image changes
    const originalUpdateLightboxImage = updateLightboxImage;
    updateLightboxImage = function() {
        originalUpdateLightboxImage();
        updateImageCounter();
    };

    // ===== Image Loading State =====
    lightboxImage.addEventListener('load', function() {
        this.style.opacity = '1';
    });

    lightboxImage.addEventListener('loadstart', function() {
        this.style.opacity = '0.5';
    });

})();
