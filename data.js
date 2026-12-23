// Birds in code order (A–AI), then the 35 people. The words on the pages are in index.html.
window.BIRDS = [
  "African Grey Parrot", "Albatross", "American Kestrel", "Andean Condor", "Atlantic Puffin",
  "Australian Magpie", "Baby Mourning Dove", "Brown Owl", "California Quail", "Canary",
  "Cardinal", "Chinstrap Penguin", "Cockatoo", "Common Nightingale", "Crow",
  "Eagle", "Egret", "Emu", "Falcon", "Kingfisher",
  "Mike Tyson’s Pigeon", "Mourning Dove", "Osprey", "Ostrich", "Pheasant",
  "Pink Flamingo", "Quetzal", "Red-Billed Blue Magpie", "Red-Headed Woodpecker", "Red-Tailed Hawk",
  "Sandpiper", "Toucan", "Turkey Vulture", "White Dove", "White Tern"
].map((name, i) => ({ code: (i > 25 ? "A" : "") + String.fromCharCode(65 + i % 26), name }));

window.SUSPECTS = ["Aaron", "Alex", "Anna", "Blake", "Brian", "Cam", "Danny", "Dante", "Daoud", "Deepesh",
  "Erikka", "Gabby", "Gracie", "Ivan", "Jesse", "Julien", "Kabir", "Lee", "Mary", "Michael", "Minerva",
  "MJ", "Mo", "Nico", "Nicole", "Noah", "Rosie", "Sam", "Sandra", "Stanley", "Tira", "Victor", "Will",
  "Zorig", "ZZ"];

// Where hotline pleas and results are emailed. Kept in two parts so address-harvesting bots are less
// likely to pick it up, but anyone who plays can see it.
window.SAM_EMAIL = ["ipomoea.azul", "gmail.com"].join("@");

// The leaderboard: the web address of the Google Sheet's script (see leaderboard-script.txt).
// Leave it empty to turn the leaderboard off.
window.BOARD = { url: "https://script.google.com/macros/s/AKfycbzppBt2bhyrDW614pAtloLh3yL_mEzn2RVcyaIUcSrH7Ky2qg7UZ3taebgIsV7mRwcV/exec" };
