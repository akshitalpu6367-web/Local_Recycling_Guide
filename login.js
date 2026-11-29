
// STEP 1: SELECT HTML ELEMENTS

const username = document.getElementById("username");
const password = document.getElementById("password");
const role = document.getElementById("role");
const loginForm = document.getElementById("loginForm");


// STEP 2: LISTEN FOR FORM SUBMISSION

loginForm.addEventListener("submit", function(event) {

    // Prevent the page from reloading
    event.preventDefault();


    // STEP 3: GET USER INPUT VALUES

    const enteredUsername = username.value.trim();
    const enteredPassword = password.value.trim();
    const selectedRole = role.value;


    // STEP 4: CHECK EMPTY FIELDS

    if (enteredUsername === "" || enteredPassword === "" || selectedRole === "") {

        alert("Please fill all the fields!");
        return;

    }


    // STEP 5: REDIRECT ACCORDING TO ROLE

    let destination = "";

    if (selectedRole === "public-user") {

       window.location.href = "public.html";

    }

    else if (selectedRole === "recycler") {

       window.location.href = "recycler.html";

    }

    else if (selectedRole === "admin") {

        window.location.href = "admin.html";

    }

    else {

        alert("Please select a valid role!");
        return;

    }


});
