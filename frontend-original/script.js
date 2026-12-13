
/* =================================
   TEMPORARY DEMO USER STORAGE
================================= */

// This is temporary memory storage.
// It will reset when the browser is refreshed.
// Do not use this for real authentication.

let registeredUser = null;


/* =================================
   PAGE NAVIGATION
================================= */

function showPage(pageName) {

    const pages = document.querySelectorAll(".screen");

    const selectedPage = document.getElementById(pageName);

    if (!selectedPage) {
        console.error("Page not found:", pageName);
        return;
    }

    pages.forEach(page => {
        page.classList.add("hidden");
    });

    selectedPage.classList.remove("hidden");

    window.scrollTo(0, 0);

}


/* =================================
   FILE VALIDATION
================================= */

function validatePDF(file, required = true) {

    if (!file) {

        if (required) {
            alert("Please upload your PDF file.");
            return false;
        }

        return true;
    }

    const isPDF =
        file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf");

    if (!isPDF) {

        alert("Only PDF files are allowed.");

        return false;
    }

    // Maximum file size: 5 MB

    const maxSize = 5 * 1024 * 1024;

    if (file.size > maxSize) {

        alert("File size must not exceed 5 MB.");

        return false;
    }

    return true;

}


/* =================================
   REGISTRATION FUNCTION
================================= */

const registerForm =
    document.getElementById("registerForm");

registerForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name =
        document.getElementById("regName").value.trim();

    const email =
        document.getElementById("regEmail").value.trim();

    const phone =
        document.getElementById("regPhone").value.trim();

    const role =
        document.getElementById("regRole").value;

    const password =
        document.getElementById("regPassword").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;

    const qualification =
        document.getElementById("regQualification").value.trim();

    const skills =
        document.getElementById("regSkills").value.trim();

    const interests =
        document.getElementById("regInterests").value.trim();

    const cv =
        document.getElementById("regCV").files[0];


    // Check password length

    if (password.length < 8) {

        alert("Password must contain at least 8 characters.");

        return;
    }


    // Check password confirmation

    if (password !== confirmPassword) {

        alert("Passwords do not match!");

        return;
    }


    // Validate CV

    if (!validatePDF(cv)) {
        return;
    }


    // Prevent duplicate email in this demo

    if (
        registeredUser &&
        registeredUser.email.toLowerCase() === email.toLowerCase()
    ) {

        alert("This email is already registered.");

        return;
    }


    // Store temporary demonstration data

    registeredUser = {

        name: name,
        email: email,
        phone: phone,
        role: role,
        password: password,
        qualification: qualification,
        skills: skills,
        interests: interests

    };


    alert("Registration Successful! Please login.");

    registerForm.reset();

    showPage("login");

});


/* =================================
   LOGIN FUNCTION
================================= */

const loginForm =
    document.getElementById("loginForm");

loginForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const email =
        document.getElementById("loginEmail").value.trim();

    const password =
        document.getElementById("loginPassword").value;

    const role =
        document.getElementById("loginRole").value;


    // Check if a user has registered

    if (!registeredUser) {

        alert("No registered account found. Please register first.");

        showPage("register");

        return;
    }


    // Check login information

    if (
        email.toLowerCase() !== registeredUser.email.toLowerCase() ||
        password !== registeredUser.password ||
        role !== registeredUser.role
    ) {

        alert("Invalid email, password or role.");

        return;
    }


    // Fill application details automatically

    document.getElementById("appName").value =
        registeredUser.name;

    document.getElementById("appEmail").value =
        registeredUser.email;

    document.getElementById("appPhone").value =
        registeredUser.phone;

    document.getElementById("appQualification").value =
        registeredUser.qualification;

    document.getElementById("appSkills").value =
        registeredUser.skills;


    alert("Login Successful!");

    loginForm.reset();

    showPage("application");

});


/* =================================
   APPLICATION FUNCTION
================================= */

const applicationForm =
    document.getElementById("applicationForm");

applicationForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const cv =
        document.getElementById("appCV").files[0];

    const certificates =
        document.getElementById("appCertificates").files;


    // Validate CV

    if (!validatePDF(cv)) {
        return;
    }


    // Validate certificates

    for (const certificate of certificates) {

        if (!validatePDF(certificate)) {
            return;
        }

    }


    alert("Application Submitted Successfully!");

    applicationForm.reset();

    showPage("success");

});


/* =================================
   FORGOT PASSWORD
================================= */

document
    .getElementById("forgotPassword")
    .addEventListener("click", function(event) {

        event.preventDefault();

        alert(
            "Password recovery will be available " +
            "after backend integration."
        );

    });


/* =================================
   INITIAL PAGE
================================= */

showPage("home");
