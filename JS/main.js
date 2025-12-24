
var nameInput = document.getElementById("Name");
var phoneInput = document.getElementById("Phone");
var emailInput = document.getElementById("Email");
var addressInput = document.getElementById("Address");
var groupInput = document.getElementById("Group");
var favoriteInput = document.getElementById("Type");
var emergencyInput = document.getElementById("type");
var phoneError = document.getElementById("phoneError");
var emailError = document.getElementById("emailError");

var contacts = [];



var stored = localStorage.getItem("contacts");
if (stored) {
  contacts = JSON.parse(stored);

  display();
  displayFavorites();
  displayEmergency();
}
function getInitials(name) {
  return name.split(" ").map(function (s) { return (s[0] || "").toUpperCase(); }).slice(0, 2).join("");
}

var currentIndex = -1;
function add() {
  var contact = {
    name: nameInput.value.trim(),
    phone: phoneInput.value.trim(),
    email: emailInput.value.trim(),
    address: addressInput.value.trim(),
    group: groupInput.value.trim(),
    fav: favoriteInput.checked,
    emer: emergencyInput.checked
  }
  var phoneRegex = /^(01[0-2|5]{1}[0-9]{8})$/;
  var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var valid = true;


  if (!phoneRegex.test(contact.phone)) {
    phoneError.classList.remove("d-none");
    valid = false;
  }


  if (contact.email !== "" && !emailRegex.test(contact.email)) {
    emailError.classList.remove("d-none");
    valid = false;
  }

  if (!valid) return;


  var duplicate = findDuplicatePhone(contact.phone);

  if (duplicate) {
    Swal.fire({
      icon: "error",
      title: "Duplicate Phone Number",
      text: "A contact with this phone number already exists: " + duplicate,
      confirmButtonText: "OK"
    });
    return;
  }


  var messageTitle = "";
  var messageText = "";

  if (currentIndex === -1) {
    contacts.push(contact);
    messageTitle = "Added!";
    messageText = "Contact has been added successfully.";
  } else {
    contacts[currentIndex] = contact;
    currentIndex = -1;
    messageTitle = "Updated!";
    messageText = "Contact has been updated successfully.";
  }



  localStorage.setItem("contacts", JSON.stringify(contacts));

  clear();
  display();
  displayFavorites();
  displayEmergency();
  bootstrap.Modal.getInstance(
    document.getElementById("staticBackdrop")
  ).hide();

  Swal.fire({
    icon: "success",
    title: messageTitle,
    text: messageText,
    confirmButtonText: "OK"
  });
  document.getElementById("number").innerHTML = `Manage and organize your ${contacts.length} contacts`
}

function clear() {
  nameInput.value = "";
  phoneInput.value = "";
  emailInput.value = "";
  addressInput.value = "";
  groupInput.value = "";
  favoriteInput.checked = false;
  emergencyInput.checked = false;

}
function display() {
  var cartona = "";
  var favCount = 0;
  var emerCount = 0;
  if (contacts.length === 0) {
    document.getElementById("contact").classList.remove("col-12", "col-lg-6")
    document.getElementById("contact").innerHTML = `
      <div class="text-center mx-auto mt-5">
        <div class="no-contacts mx-auto d-flex justify-content-center align-items-center rounded-12 mb-3">
          <i class="fa-solid fa-address-book fa-xl" style="color: #D1D5DC;"></i>
        </div>
        <p class="m-0 fw-medium">No contacts found</p>
        <span class="mt-1 d-block">Click "Add Contact" to get started</span>
      </div>
    `;

    return;
  }

  for (var i = 0; i < contacts.length; i++) {

    var c = contacts[i];

    if (c.fav) favCount++;
    if (c.emer) emerCount++;

    var initials = getInitials(contacts[i].name);

    cartona += `
        <div class="col-12 col-lg-6 contact-card-info p-0">
        <div class="contant-info bg-white">
            <div class="col-12 d-flex align-items-start gap-3 mb-2 p-0 h-56">
                <div class="profile-img d-flex justify-content-center align-items-center rounded-12 text-white">
                    <h2 class="fs-18 m-0 fw-600">${initials}</h2>
                </div>
                <div class="contact-name-phone d-flex flex-column">
                    <span class="fw-bold name">${c.name}</span>
                    <span class="fs-14 phone fw-medium d-flex align-items-center gap-1 mt-1 ">
                        <div class="d-flex justify-content-center align-items-center rounded-2 phone-logo">
                            <i class="fa-solid fa-phone fa-xs" style="color: #155dfc;"></i>
                        </div> ${c.phone}
                    </span>
                </div>
            </div>

            ${c.email ? `<div class="col-12 d-flex gap-2 align-items-start mb-2 mt-2 p-0">
                <div class="d-flex justify-content-center align-items-center rounded-2 email-logo">
                    <i class="fa-solid fa-envelope fa-xs" style="color: #7F22FE;"></i>
                </div>
                <span class="fs-14">${c.email}</span>
            </div>` : ""}

            ${c.address ? `<div class="col-12 d-flex gap-2 align-items-start p-0 ">
                <div class="d-flex justify-content-center align-items-center rounded-2 address-logo">
                    <i class="fa-solid fa-location-dot fa-xs" style="color: #009966;"></i>
                </div>
                <span class="fs-14">${c.address}</span>
            </div>` : ""}

         ${c.group ? ` <div class="col-12 gx-2 p-0  category-card">
                <span class="category px-2 py-1 rounded-2 fw-medium flex-grow-0">${c.group}</span>
            </div> `: ""} 


        </div>
                  <div class="contant-quick d-flex justify-content-between gap-2  col-12">
  <div class="d-flex gap-2">
<a href="tel:${c.phone}" class=" text-decoration-none d-flex justify-content-center align-items-center rounded-2 phone-Logo"><i class="fa-solid fa-phone fa-sm" style="color: #009966;"></i></a>
<a href="mailto:${c.email}" class=" text-decoration-none d-flex justify-content-center align-items-center rounded-2 email-Logo"><i class="fa-solid fa-envelope fa-sm" style="color: #7F22FE;"></i></a>
</div>
<div class="contact-methods d-flex gap-2">
<button class=" d-flex justify-content-center align-items-center rounded-2 favourite-logo" onclick="toggleFav(${i})">${c.fav ? '<i class="fa-solid fa-star fa-sm" style="color: #FFB900"></i>' : '<i class="fa-regular fa-star fa-sm" style="color: #6a7282;"></i>'}</button>
<button class=" d-flex justify-content-center align-items-center rounded-2 emer-logo" onclick="toggleEmer(${i})">${c.emer ? '<i class="fa-solid fa-heart-pulse fa-sm" style="color: #FF2056"></i>' : '<i class="fa-regular fa-heart fa-sm" style="color: #6a7282;"></i>'}</button>
<button class=" d-flex justify-content-center align-items-center rounded-2 update-logo" onclick="preupdate(${i})"><i class="fa-solid fa-pen fa-sm" style="color: #6A7282;"></i></button>
<button class=" d-flex justify-content-center align-items-center rounded-2 delete-logo" onclick="deleteContact(${i})"><i class="fa-solid fa-trash fa-sm" style="color: #6A7282;"></i></button>
</div>
</div>
</div>`;
  }

  document.getElementById("contact").innerHTML = cartona;
  document.getElementById("total").innerHTML = contacts.length;
  document.getElementById("fav").innerHTML = favCount;
  document.getElementById("emer").innerHTML = emerCount;
  document.getElementById("number").innerHTML = `Manage and organize your ${contacts.length} contacts`
}

function toggleFav(index) {
  contacts[index].fav = !contacts[index].fav;
  localStorage.setItem("contacts", JSON.stringify(contacts));

  display();
  displayFavorites();
}
function toggleEmer(index) {
  contacts[index].emer = !contacts[index].emer;
  localStorage.setItem("contacts", JSON.stringify(contacts));

  display();
  displayEmergency();
}



function displayFavorites() {
  var favBox = document.getElementById("favBox");
  var favcartona = "";
  var Fav = false;

  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].fav) {
      var c = contacts[i];
      Fav = true;
      var initials = getInitials(c.name);

      favcartona += `
        <div class=" d-flex justify-content-between px-10 py-10 mb-2">
          <div class="d-flex align-items-center gap-2">
            <div class="profile-image d-flex justify-content-center align-items-center rounded-2 text-white">
              <span class="fs-14 fw-600">${initials}</span>
            </div>
            <div class="contact-name-phone d-flex flex-column">
              <span class="fw-bold fs-14">${c.name}</span>
              <span class="fs-12 fw-medium">${c.phone}</span>
            </div>
          </div>
    <a class="text-decoration-none d-flex justify-content-center align-items-center rounded-2 phone-Logo" href="tel:${c.phone}"><i class="fa-solid fa-phone fa-sm" style="color: #009966;"></i></a>
        </div>
      `;
    }
  }

  if (Fav) {
    favBox.innerHTML = favcartona;

    var favCount = 0;

    for (var i = 0; i < contacts.length; i++) {
      if (contacts[i].fav) {
        favCount++;
      }
    }

    if (favCount > 5) {
      favBox.classList.add("scroll-box");
    } else {
      favBox.classList.remove("scroll-box");
    }

  } else {
    favBox.innerHTML = `
    <div class="fav-contacts py-32 ">
      <p class="fs-14 fw-medium text-center">No favorites yet</p>
    </div>
  `;
    favBox.classList.remove("scroll-box");
  }

}



function displayEmergency() {
  var emerBox = document.getElementById("emerBox");
  var emercartona = "";
  var emer = false;

  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].emer) {
      var c = contacts[i];
      emer = true;
      var initials = getInitials(contacts[i].name);

      emercartona += `
        <div class=" d-flex justify-content-between px-10 py-10 mb-2">
          <div class="d-flex align-items-center gap-2">
            <div class="profile-image d-flex justify-content-center align-items-center rounded-2 text-white">
              <span class="fs-14 fw-600">${initials}</span>
            </div>
            <div class="contact-name-phone d-flex flex-column">
              <span class="fw-bold fs-14">${contacts[i].name}</span>
              <span class="fs-12 fw-medium">${contacts[i].phone}</span>
            </div>
          </div>
      <a href="tel:${c.phone}" class="text-decoration-none d-flex justify-content-center align-items-center rounded-2 emer-logo"><i class="fa-solid fa-phone fa-sm" style="color: #ff2056;"></i></a>
        </div>
      `;
    }
  }

  if (emer) {
    emerBox.innerHTML = emercartona;

    var emerCount = 0;

    for (var i = 0; i < contacts.length; i++) {
      if (contacts[i].emer) {
        emerCount++;
      }
    }

    if (emerCount > 5) {
      emerBox.classList.add("scroll-box");
    } else {
      emerBox.classList.remove("scroll-box");
    }

  } else {
    emerBox.innerHTML = `
    <div class="fav-contacts py-32 ">
      <p class="fs-14 fw-medium text-center">No emergency contacts</p>
    </div>
  `;
    emerBox.classList.remove("scroll-box");
  }

}
function search(term) {
  var cartona = "";

  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].name.toUpperCase().includes(term.toUpperCase()) || contacts[i].phone.includes(term) || (contacts[i].email && contacts[i].email.toLowerCase().includes(term.toLowerCase()))) {
      var c = contacts[i];
      var initials = getInitials(c.name);
      cartona += `
        
          <div class="col-12 col-lg-6 contact-card-info p-0">
        <div class="contant-info bg-white">
            <div class="col-12 d-flex align-items-start gap-3 mb-2 p-0 h-56">
                <div class="profile-img d-flex justify-content-center align-items-center rounded-12 text-white">
                    <h2 class="fs-18 m-0 fw-600">${initials}</h2>
                </div>
                <div class="contact-name-phone d-flex flex-column">
                    <span class="fw-bold name">${c.name}</span>
                    <span class="fs-14 phone fw-medium d-flex align-items-center gap-1 mt-1 ">
                        <div class="d-flex justify-content-center align-items-center rounded-2 phone-logo">
                            <i class="fa-solid fa-phone fa-xs" style="color: #155dfc;"></i>
                        </div> ${c.phone}
                    </span>
                </div>
            </div>

            ${c.email ? `<div class="col-12 d-flex gap-2 align-items-start mb-2 mt-2 p-0">
                <div class="d-flex justify-content-center align-items-center rounded-2 email-logo">
                    <i class="fa-solid fa-envelope fa-xs" style="color: #7F22FE;"></i>
                </div>
                <span class="fs-14">${c.email}</span>
            </div>` : ""}

            ${c.address ? `<div class="col-12 d-flex gap-2 align-items-start p-0 ">
                <div class="d-flex justify-content-center align-items-center rounded-2 address-logo">
                    <i class="fa-solid fa-location-dot fa-xs" style="color: #009966;"></i>
                </div>
                <span class="fs-14">${c.address}</span>
            </div>` : ""}

         ${c.group ? ` <div class="col-12 gx-2 p-0  category-card">
                <span class="category px-2 py-1 rounded-2 fw-medium flex-grow-0">${c.group}</span>
            </div> `: ""} 


        </div>
                  <div class="contant-quick d-flex justify-content-between gap-2  col-12">
  <div class="d-flex gap-2">
<a href="tel:${c.phone}" class=" text-decoration-none d-flex justify-content-center align-items-center rounded-2 phone-Logo"><i class="fa-solid fa-phone fa-sm" style="color: #009966;"></i></a>
<a href="mailto:${c.email}" class=" text-decoration-none d-flex justify-content-center align-items-center rounded-2 email-Logo"><i class="fa-solid fa-envelope fa-sm" style="color: #7F22FE;"></i></a>
</div>
<div class="contact-methods d-flex gap-2">
<button class=" d-flex justify-content-center align-items-center rounded-2 favourite-logo" onclick="toggleFav(${i})">${c.fav ? '<i class="fa-solid fa-star fa-sm" style="color: #FFB900"></i>' : '<i class="fa-regular fa-star fa-sm" style="color: #6a7282;"></i>'}</button>
<button class=" d-flex justify-content-center align-items-center rounded-2 emer-logo" onclick="toggleEmer(${i})">${c.emer ? '<i class="fa-solid fa-heart-pulse fa-sm" style="color: #FF2056"></i>' : '<i class="fa-regular fa-heart fa-sm" style="color: #6a7282;"></i>'}</button>
<button class=" d-flex justify-content-center align-items-center rounded-2 update-logo" onclick="preupdate(${i})"><i class="fa-solid fa-pen fa-sm" style="color: #6A7282;"></i></button>
<button class=" d-flex justify-content-center align-items-center rounded-2 delete-logo" onclick="deleteContact(${i})"><i class="fa-solid fa-trash fa-sm" style="color: #6A7282;"></i></button>
</div>
</div>
</div>`;


    }

  }
  document.getElementById("contact").innerHTML = cartona;
}
function deleteContact(NumberOfContact) {

  var contactName = contacts[NumberOfContact].name;

  Swal.fire({
    icon: 'warning',
    title: 'Delete Contact?',
    text: `Are you sure you want to delete ${contactName}? This action cannot be undone.`,
    showCancelButton: true,
    confirmButtonText: 'Yes, delete it!',
    cancelButtonText: 'Cancel',
    confirmButtonColor: '#e53935',
    cancelButtonColor: '#6c757d'
  }).then((result) => {

    if (result.isConfirmed) {


      contacts.splice(NumberOfContact, 1);
      display();
      displayFavorites();
      displayEmergency();
      localStorage.setItem("contacts", JSON.stringify(contacts));





      Swal.fire({
        icon: 'success',
        title: 'Deleted!',
        text: 'Contact has been deleted.',
        showConfirmButton: false,
        timer: 2000
      });

    }

  });

}


function preupdate(index) {
  currentIndex = index;
  nameInput.value = contacts[index].name
  phoneInput.value = contacts[index].phone
  emailInput.value = contacts[index].email
  addressInput.value = contacts[index].address
  groupInput.value = contacts[index].group
  favoriteInput.checked = contacts[index].fav;
  emergencyInput.checked = contacts[index].emer;

  var modal = new bootstrap.Modal(document.getElementById('staticBackdrop'));
  modal.show();


}
function findDuplicatePhone(phone) {
  for (var i = 0; i < contacts.length; i++) {

    if (i !== currentIndex && contacts[i].phone === phone) {
      return contacts[i].name;
    }

  }
  return null;
}
