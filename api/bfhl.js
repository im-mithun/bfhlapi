
function buildResponse({
  isSuccess,
  fullName,
  dob,
  email,
  rollNumber,
  oddNumbers,
  evenNumbers,
  alphabets,
  specials,
  sumStr,
  concatStr,
}) {
  return {
    is_success: isSuccess,
    user_id: `${(fullName || "john_doe").toLowerCase()}_${dob || "17091999"}`,
    email: email || "john@xyz.com",
    roll_number: rollNumber || "ABCD123",
    odd_numbers: oddNumbers,
    even_numbers: evenNumbers,
    alphabets: alphabets,
    special_characters: specials,
    sum: sumStr,
    concat_string: concatStr,
  };
}

function classifyItem(s) {
  if (/^\d+$/.test(s)) return "number";
  if (/^[A-Za-z]+$/.test(s)) return "alpha";
  if (/^[^A-Za-z0-9]+$/.test(s)) return "special";
  return "special";
}

function altCapsReverseFromLetters(allLetters) {
  const rev = [...allLetters].reverse();
  return rev
    .map((ch, i) => (i % 2 === 0 ? ch.toUpperCase() : ch.toLowerCase()))
    .join("");
}

export default function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method !== "POST") {
    const out = buildResponse({
      isSuccess: false,
      fullName: process.env.FULL_NAME,
      dob: process.env.DOB_DDMMYYYY,
      email: process.env.EMAIL,
      rollNumber: process.env.ROLL_NUMBER,
      oddNumbers: [],
      evenNumbers: [],
      alphabets: [],
      specials: [],
      sumStr: "0",
      concatStr: "",
    });
    res.status(200).json(out);
    return;
  }

  try {
    const body = req.body || {};
    const data = Array.isArray(body.data) ? body.data : null;
    const odd_numbers = [];
    const even_numbers = [];
    const alphabets = [];
    const special_characters = [];
    let sumBig = 0n;
    const allLetters = [];

    if (data) {
      for (const raw of data) {
        const s = String(raw).trim();
        const letters = s.match(/[A-Za-z]/g);
        if (letters) allLetters.push(...letters);

        const kind = classifyItem(s);

        if (kind === "number") {
          const n = BigInt(s);
          if (n % 2n === 0n) {
            even_numbers.push(s);
          } else {
            odd_numbers.push(s);
          }
          sumBig += n;
        } else if (kind === "alpha") {
          alphabets.push(s.toUpperCase());
        } else {
          special_characters.push(s);
        }
      }
    }

    const concat_string = altCapsReverseFromLetters(allLetters);
    const out = buildResponse({
      isSuccess: !!data,
      fullName: process.env.FULL_NAME,
      dob: process.env.DOB_DDMMYYYY,
      email: process.env.EMAIL,
      rollNumber: process.env.ROLL_NUMBER,
      oddNumbers: odd_numbers,
      evenNumbers: even_numbers,
      alphabets: alphabets,
      specials: special_characters,
      sumStr: sumBig.toString(),
      concatStr: concat_string,
    });

    res.status(200).json(out);
  } catch {
    const out = buildResponse({
      isSuccess: false,
      fullName: process.env.FULL_NAME,
      dob: process.env.DOB_DDMMYYYY,
      email: process.env.EMAIL,
      rollNumber: process.env.ROLL_NUMBER,
      oddNumbers: [],
      evenNumbers: [],
      alphabets: [],
      specials: [],
      sumStr: "0",
      concatStr: "",
    });
    res.status(200).json(out);
  }
}
