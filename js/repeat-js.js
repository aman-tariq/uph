document.addEventListener("DOMContentLoaded", () => {
  const carousels = document.querySelectorAll(".book-sale");

  // Debounce utility function
  const debounce = (func, wait) => {
    let timeout;
    return (...args) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(null, args), wait);
    };
  };

  carousels.forEach((carouselContainer) => {
    const carousel = carouselContainer.querySelector(".carousel");
    const sectionId = carouselContainer.id;
    const prefix = sectionId.split('-')[0]; // e.g., 'arabic', 'journey', 'goodness', 'practice'
    const leftArrow = carouselContainer.querySelector(`#left-${prefix}`);
    const rightArrow = carouselContainer.querySelector(`#right-${prefix}`);
    
    let isDragging = false;
    let startX;
    let startScrollLeft;
    let timeoutId;
    let isInteracting = false; // Track user interaction

    // Calculate the number of cards to show based on screen size
    const updateCardsPerView = () => {
      const card = carousel.querySelector(".card");
      if (!card) return 1;
      const cardWidth = card.offsetWidth + 24; // Include gap
      const wrapperWidth = carouselContainer.querySelector(".wrapper").offsetWidth;
      return Math.max(1, Math.floor(wrapperWidth / cardWidth));
    };

    let cardsPerView = updateCardsPerView();
    const firstCardWidth = carousel.querySelector(".card")?.offsetWidth || 0;
    const allCards = carousel.querySelectorAll(".card");
    const totalCards = allCards.length;

    // Add clones for infinite scroll (optimized to limit clones)
    const addClones = () => {
      if (totalCards === 0) return;
      const clonesStart = [];
      const clonesEnd = [];
      allCards.forEach(card => {
        const cloneStart = card.cloneNode(true);
        const cloneEnd = card.cloneNode(true);
        cloneStart.classList.add("clone");
        cloneEnd.classList.add("clone");
        clonesStart.push(cloneStart);
        clonesEnd.push(cloneEnd);
      });
      // Append only necessary clones (one set per direction)
      clonesStart.forEach(clone => carousel.appendChild(clone));
      clonesEnd.reverse().forEach(clone => carousel.insertBefore(clone, carousel.firstChild));
    };

    addClones();

    // Scroll to initial position to hide clones
    if (firstCardWidth && totalCards) {
      carousel.scrollLeft = firstCardWidth * totalCards;
    }

    const infiniteScroll = () => {
      if (!firstCardWidth || !totalCards) return;
      if (carousel.scrollLeft <= firstCardWidth * 0.5) {
        carousel.classList.add("no-transition");
        carousel.scrollLeft += firstCardWidth * totalCards * 2;
        carousel.classList.remove("no-transition");
      } else if (carousel.scrollLeft >= carousel.scrollWidth - firstCardWidth * (cardsPerView + 0.5)) {
        carousel.classList.add("no-transition");
        carousel.scrollLeft -= firstCardWidth * totalCards * 2;
        carousel.classList.remove("no-transition");
      }
    };

    // Autoplay with interaction check
    const autoPlay = () => {
      if (window.innerWidth < 992 || isInteracting) return;
      timeoutId = setTimeout(() => {
        carousel.scrollLeft += firstCardWidth;
        infiniteScroll();
        autoPlay();
      }, 4000);
    };

    autoPlay();

    // Arrow button click handlers
    leftArrow.addEventListener("click", () => {
      isInteracting = true;
      carousel.scrollLeft -= firstCardWidth * cardsPerView;
      infiniteScroll();
      clearTimeout(timeoutId);
      setTimeout(() => {
        isInteracting = false;
        autoPlay();
      }, 1000); // Resume autoplay after 1s
    });

    rightArrow.addEventListener("click", () => {
      isInteracting = true;
      carousel.scrollLeft += firstCardWidth * cardsPerView;
      infiniteScroll();
      clearTimeout(timeoutId);
      setTimeout(() => {
        isInteracting = false;
        autoPlay();
      }, 1000);
    });

    // Drag and touch functionality
    const startDrag = (e) => {
      isDragging = true;
      isInteracting = true;
      carousel.classList.add("dragging");
      startX = e.pageX || e.touches[0].pageX;
      startScrollLeft = carousel.scrollLeft;
      clearTimeout(timeoutId);
    };

    const dragMove = (e) => {
      if (!isDragging) return;
      const x = e.pageX || (e.touches && e.touches[0].pageX);
      if (x) {
        carousel.scrollLeft = startScrollLeft - (x - startX);
      }
    };

    const stopDrag = () => {
      if (isDragging) {
        isDragging = false;
        carousel.classList.remove("dragging");
        infiniteScroll();
        setTimeout(() => {
          isInteracting = false;
          autoPlay();
        }, 1000);
      }
    };

    carousel.addEventListener("mousedown", startDrag);
    carousel.addEventListener("touchstart", startDrag);
    carousel.addEventListener("mousemove", dragMove);
    carousel.addEventListener("touchmove", dragMove);
    document.addEventListener("mouseup", stopDrag);
    document.addEventListener("touchend", stopDrag);

    // Debounced scroll handler
    carousel.addEventListener("scroll", debounce(infiniteScroll, 100));

    // Debounced resize handler
    window.addEventListener("resize", debounce(() => {
      cardsPerView = updateCardsPerView();
      infiniteScroll();
    }, 200));

    // Debug logging (remove in production)
    carousel.addEventListener("scroll", () => {
      console.log(`[${prefix}] scrollLeft: ${carousel.scrollLeft}, scrollWidth: ${carousel.scrollWidth}`);
    });
  });
});