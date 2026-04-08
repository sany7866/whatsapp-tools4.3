// =====================
// LOAD ARITHMETIC TOOL
// =====================
function loadArithmeticTool() {
  const area = document.getElementById("tool-area");

  area.innerHTML = `
    <h3>Arithmetic Calculator</h3>

    <p class="info-text">
      Examples you can solve:<br>
      5 + 3 + 2<br>
      10 + (5 × 2)<br>
      20 / 5 + 3<br>
      (2 + 3) × (4 + 1)<br>
      2^3 + 4<br>
      1/2 + 3/4
    </p>

    <input type="text" id="arithInput" placeholder="Write question here">

    <input type="file" id="imageInput" accept="image/*">
    <button onclick="readArithmeticImage()">Upload Image 📷</button>

    <button onclick="solveArithmetic()">Calculate</button>

    <div id="result"></div>
    <div id="steps" class="steps-box"></div>
  `;
}

// =====================
// OCR (BASIC)
// =====================
function readArithmeticImage() {
  const file = document.getElementById("imageInput").files[0];
  if (!file) return alert("Select image first!");
  alert("OCR basic mode: Please type manually for now.");
}

// =====================
// MAIN SOLVER
// =====================
function solveArithmetic() {
  let input = document.getElementById("arithInput").value;

  if (!input) {
    alert("Enter a calculation!");
    return;
  }

  let steps = [];

  try {
    let expr = input
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/\s+/g, "");

    steps.push(`Given: ${input}`);

    // =====================
    // STEP 1: BRACKETS
    // =====================
    while (expr.includes("(")) {
      let innerMatch = expr.match(/\(([^()]+)\)/);
      if (!innerMatch) break;

      let inner = innerMatch[1];
      let value = calculateSimple(inner, steps);

      steps.push(`Solve bracket: (${inner}) = ${value}`);

      expr = expr.replace(innerMatch[0], value);
    }

    steps.push(`After brackets: ${expr}`);

    // =====================
    // FINAL CALCULATION
    // =====================
    let result = calculateSimple(expr, steps);

    steps.push(`Final Answer: ${result}`);

    document.getElementById("result").innerText = "Answer: " + result;

    document.getElementById("steps").innerHTML =
      "<h4>Step-by-step solution:</h4>" +
      steps.map(s => `<p>${s}</p>`).join("");

    recordUsage("arithmetic");

  } catch (e) {
    document.getElementById("result").innerText = "❌ Invalid expression!";
    document.getElementById("steps").innerHTML = "";
  }
}

// =====================
// CALCULATION ENGINE
// =====================
function calculateSimple(expr, steps) {

  // FRACTIONS
  expr = expr.replace(/(\d+)\/(\d+)/g, (m, a, b) => {
    let val = parseFloat(a) / parseFloat(b);
    steps.push(`${a}/${b} = ${val}`);
    return val;
  });

  // POWERS
  expr = expr.replace(/(-?\d+(\.\d+)?)\^(-?\d+(\.\d+)?)/g, (m, a, _, b) => {
    let val = Math.pow(parseFloat(a), parseFloat(b));
    val = parseFloat(val.toFixed(4));
    steps.push(`${a}^${b} = ${val}`);
    return val;
  });

  // MULTIPLY & DIVIDE
  expr = solveMD(expr, steps);

  // ADD & SUBTRACT
  return solveAS(expr, steps);
}

// =====================
// MULTIPLY & DIVIDE
// =====================
function solveMD(expr, steps) {
  let regex = /(-?\d+(\.\d+)?)([*/])(-?\d+(\.\d+)?)/;

  while (regex.test(expr)) {
    expr = expr.replace(regex, (match, a, _, op, b) => {
      let result;

      if (op === "*") {
        result = parseFloat(a) * parseFloat(b);
        steps.push(`${a} × ${b} = ${result}`);
      } else {
        if (parseFloat(b) === 0) throw "Division by zero";
        result = parseFloat(a) / parseFloat(b);
        steps.push(`${a} ÷ ${b} = ${result}`);
      }

      return parseFloat(result.toFixed(4));
    });
  }

  return expr;
}

// =====================
// ADD & SUBTRACT
// =====================
function solveAS(expr, steps) {
  let tokens = expr.match(/[+-]?\d+(\.\d+)?/g);

  if (!tokens) throw "Invalid expression";

  let result = 0;

  tokens.forEach(num => {
    result += parseFloat(num);
  });

  result = parseFloat(result.toFixed(4));

  steps.push(`Addition/Subtraction result = ${result}`);

  return result;
}