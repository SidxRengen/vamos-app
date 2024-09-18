const crypto = require('crypto');

const data = { /* your payload data */ };
const payload = JSON.stringify(data);

// Use your provided API key (Salt Key) and Key Index
const salt_key = 'e51bc0b5-4882-4ec3-a639-33b0df5c593b';
const key_index = 1;

// Concatenate the payload and the URL path with the salt key
const stringToSign = payload + "/pg/v1/pay" + salt_key;

// Generate the SHA-256 checksum
const sha256 = crypto.createHash('sha256').update(stringToSign).digest('hex');

// Format the checksum for the X-VERIFY header
const checksum = sha256 + '###' + key_index;

// Use this checksum in the headers of your API request
console.log("X-VERIFY Header Checksum:", checksum);
