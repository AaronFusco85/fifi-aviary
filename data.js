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

// Where the Bird Hotline's texts go, for example "+12125550123". Anyone can read this file, so a number
// here is public. Leave it empty and the message opens with no recipient, for the player to pick Sam.
window.HOTLINE_NUMBER = "";
