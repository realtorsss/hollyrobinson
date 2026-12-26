// Every home on the site comes from this list. Add, edit or remove an entry here
// and both the home page and homes.html update.
//
// status: "active" or "sold". For a sold home, set sold: "YYYY-MM-DD".
// photo:  file name in images/listings without the extension. Each photo needs
//         two files: <photo>.webp (about 1350px wide) and <photo>-720.webp (720px wide).
//
// A home with no photo yet shows as a line under "More closed sales". Those need only
// id, status, sold, side ("seller" or "buyer", whoever Holly represented), price and address.
// Add beds, baths, sqft, photo and alt to turn one into a full card.
window.LISTINGS = [
  { id: "federal-way-280th", status: "sold", sold: "2026-12-10", side: "seller", price: 775000, street: "2396 S 280th Pl", city: "Federal Way", zip: "98003" },
  { id: "bremerton-naval", status: "sold", sold: "2026-11-06", side: "buyer", price: 170000, street: "1588 Naval Ave #2", city: "Bremerton", zip: "98312" },
  { id: "bremerton-faith", status: "sold", sold: "2026-09-21", side: "buyer", price: 733000, street: "3929 Faith Pl NW", city: "Bremerton", zip: "98312" },
  { id: "tacoma-a-st", status: "sold", sold: "2026-08-13", side: "buyer", price: 1040000, street: "3637 A St", city: "Tacoma", zip: "98418" },
  {
    id: "federal-way-350th",
    status: "sold",
    sold: "2026-08-31",
    price: 530000,
    street: "1622 SW 350th St",
    city: "Federal Way",
    zip: "98023",
    beds: 3,
    baths: 1,
    sqft: 960,
    photo: "federal-way-1622-sw-350th",
    alt: "Green single-story house with a brick chimney, a front bench and a shaded lawn"
  },
  {
    id: "yelm-clear-lake",
    status: "sold",
    sold: "2026-05-29",
    price: 415000,
    street: "22221 N Clear Lake Blvd SE",
    city: "Yelm",
    zip: "98597",
    beds: 2,
    baths: 2,
    sqft: 1408,
    photo: "yelm-22221-clear-lake",
    alt: "Blue-gray barn-roofed house with an orange door, set among tall firs"
  },
  {
    id: "puyallup-157th",
    status: "sold",
    sold: "2026-03-25",
    price: 410000,
    street: "8716 157th Street Ct E",
    city: "Puyallup",
    zip: "98375",
    beds: 3,
    baths: 2,
    sqft: 1334,
    photo: "puyallup-8716-157th-st-ct-e",
    alt: "White single-story house with a charcoal garage door and a wide green lawn"
  },
  {
    id: "university-place-bridgeport",
    status: "sold",
    sold: "2025-09-02",
    price: 330000,
    street: "5527 Bridgeport Way W Unit B",
    city: "University Place",
    zip: "98467",
    beds: 2,
    baths: 1.5,
    sqft: 1441,
    photo: "university-place-5527-bridgeport-unitb",
    alt: "White two-level condo with a balcony, patio and hydrangeas beside the lawn"
  }
];
