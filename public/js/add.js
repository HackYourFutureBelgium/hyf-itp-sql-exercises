// Dynamic part of add.html: pre-fill the name from the cookie.
document.getElementById('student').value = getCookies().student || '';
