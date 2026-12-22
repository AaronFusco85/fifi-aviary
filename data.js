// Birds in code order (A–AI), then the 35 suspects, then Sam's introduction.
window.BIRDS = [
  "African Grey Parrot", "Albatross", "American Kestrel", "Andean Condor", "Atlantic Puffin",
  "Australian Magpie", "Baby Mourning Dove", "Brown Owl", "California Quail", "Canary",
  "Cardinal", "Chinstrap Penguin", "Cockatoo", "Common Nightingale", "Crow",
  "Eagle", "Egret", "Emu", "Falcon", "Kingfisher",
  "Mike Tyson’s Pigeon", "Mourning Dove", "Osprey", "Ostrich", "Pheasant",
  "Pink Flamingo", "Quetzal", "Red-Billed Blue Magpie", "Red-Headed Woodpecker", "Red-Tailed Hawk",
  "Sandpiper", "Toucan", "Turkey Vulture", "White Dove", "White Tern"
].map((name, i) => ({ code: (i > 25 ? "A" : "") + String.fromCharCode(65 + i % 26), name }));

window.SUSPECTS = ["Aaron", "Alex", "Anna", "Blake", "Brian", "Cam", "Danny", "Dante", "Daoud", "Dee",
  "Erikka", "Gabby", "Gracie", "Ivan", "Jesse", "Julien", "Kabir", "Lee", "Mary", "Michael", "Minerva",
  "MJ", "Mo", "Nico", "Nicole", "Noah", "Rosie", "Sam", "Sandra", "Stanley", "Tira", "Victor", "Will",
  "Zorig", "ZZ"];

window.WELCOME = [
  ["Ladies and gentlemen, welcome to the Chez Fifi Aviary!",
   "Some birds are self-cast; others are the result of my highly unscientific interpretation of your essence. If you haven’t made it into the aviary, my apologies — I simply don’t know you well enough yet to confidently diagnose your inner bird."],
  ["Please don’t be offended.",
   "This is an exercise in silliness, not a personality assessment. If you think your bird is stupid, you’re more than welcome to come to my face and say, “My bird is stupid because you’re stupid, Sam.” All complaints will be received with love and absolutely no administrative action."],
  ["Now, put your observational skills to the test",
   "and match the birds to their human counterparts. The winner receives absolutely nothing. Not even a glass of wine. Happy birdwatching!"]
];
