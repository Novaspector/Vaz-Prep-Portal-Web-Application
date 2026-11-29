/* ==========================================
   VAZ PREPARATORY SCHOOL PORTAL
   CIT2011 - Group Project
   main.js - shared site scripts 
   Student 1: UI/UX & Core Layout Architect
   Name: Richard Carr  ID#: 2305843  
   ========================================== */

/* ---------- 1. MOBILE MENU (hamburger) ---------- */
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
        // Show/hide the menu and tell screen readers whether it is open
        const isOpen = navLinks.classList.toggle("open");
        navToggle.setAttribute("aria-expanded", isOpen);
    });
}


/* ---------- 2. HERO SLIDESHOW ---------- */
const heroSlider = document.getElementById("heroSlider");

// Only run on pages that actually have the slideshow (stops console errors elsewhere)
if (heroSlider) {

    const slides = heroSlider.querySelectorAll(".hero-slide");
    const dotsContainer = document.getElementById("heroDots");
    const prevButton = document.getElementById("heroPrev");
    const nextButton = document.getElementById("heroNext");
    const SLIDE_DELAY = 5000;        // 5 seconds per slide

    let currentSlide = 0;
    let slideTimer = null;
    const dots = [];

    // Build one dot per slide
    slides.forEach(function (slide, index) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "hero-dot";
        dot.setAttribute("aria-label", "Go to slide " + (index + 1));
        dot.addEventListener("click", function () {
            showSlide(index);
            restartTimer();
        });
        dotsContainer.appendChild(dot);
        dots.push(dot);
    });

    // Show one slide, hide the rest
    function showSlide(index) {
        // The modulo wraps around: after the last slide comes the first
        currentSlide = (index + slides.length) % slides.length;

        slides.forEach(function (slide, i) {
            slide.classList.toggle("active", i === currentSlide);
            dots[i].classList.toggle("active", i === currentSlide);
        });
    }

    function startTimer() {
        slideTimer = setInterval(function () {
            showSlide(currentSlide + 1);
        }, SLIDE_DELAY);
    }

    function restartTimer() {
        clearInterval(slideTimer);
        startTimer();
    }

    prevButton.addEventListener("click", function () {
        showSlide(currentSlide - 1);
        restartTimer();
    });

    nextButton.addEventListener("click", function () {
        showSlide(currentSlide + 1);
        restartTimer();
    });

    // Pause while the mouse is over the hero so people can read
    heroSlider.addEventListener("mouseenter", function () { clearInterval(slideTimer); });
    heroSlider.addEventListener("mouseleave", startTimer);

    showSlide(0);
    startTimer();
}


/* ---------- 3. CONTACT FORM ---------- */

const contactForm = document.getElementById("contactForm");
const formMessage = document.getElementById("formMessage");

if (contactForm && formMessage) {

    contactForm.addEventListener("submit", function (event) {

        // Prevent the browser from reloading the page
        event.preventDefault();

        // Collect the visitor's information
        const enquiry = {
            id: Date.now(),
            fullName: document.getElementById("fullName").value.trim(),
            email: document.getElementById("email").value.trim(),
            subject: document.getElementById("subject").value,
            message: document.getElementById("message").value.trim(),
            date: new Date().toISOString()
        };

        try {

            // Retrieve existing enquiries
            const savedMessages = JSON.parse(
                localStorage.getItem("vazMessages") || "[]"
            );

            // Make sure the stored data is an array
            if (!Array.isArray(savedMessages)) {
                throw new Error("Invalid message storage format.");
            }

            // Add the new enquiry
            savedMessages.push(enquiry);

            // Save the updated enquiries
            localStorage.setItem(
                "vazMessages",
                JSON.stringify(savedMessages)
            );

            // Display confirmation
            formMessage.textContent =
                "Thank you, " + enquiry.fullName +
                "! Your enquiry has been saved successfully. " +
                "No email has been sent to the school.";

            formMessage.style.display = "block";

            // Clear the form
            contactForm.reset();

        } catch (error) {

            console.error("Unable to save enquiry:", error);

            formMessage.textContent =
                "Sorry, your enquiry could not be saved. Please try again.";

            formMessage.style.display = "block";
        }
    });
}

