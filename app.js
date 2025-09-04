const inputLimit = document.getElementById("txt_cantPrimes");
const inputParagraph = document.getElementById("txt_textArea");
const inputWord = document.getElementById("txt_searchWord");
const botonGenerar = document.getElementById("btn_generate");
const salida1 = document.getElementById("lbl_cantPrimes");
const salida2 = document.getElementById("lbl_findedWord");

function crearWorker(fn) {
  const blob = new Blob([`(${fn.toString()})()`], { type: "application/javascript" });
  const url = URL.createObjectURL(blob);
  return new Worker(url);
}

botonGenerar.addEventListener("click", () => {
  salida1.textContent = "Calculando...\n";
  salida2.textContent = "Calculando...\n";

  const limit = parseInt(inputLimit.value);
  const arrTextArea = inputParagraph.value.trim()
    .split(/\s+/)
    .sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }));

  const wGetPrimes = crearWorker(workerGeneratePrimesByCribe);
  const wFindWord = crearWorker(workerBinarySearch);
  
  wGetPrimes.onmessage = (e) => {
    salida1.textContent = "";
    salida1.textContent += `Primos: ${e.data}\n`;
  }
  
  wFindWord.onmessage = (e) => {
    salida2.textContent = "";
    salida2.textContent += `Palabra encontrada: ${e.data}\n`;
  }

  wGetPrimes.postMessage(limit);
  wFindWord.postMessage({ value: inputWord.value, list: arrTextArea });
});

// Worker de primos
function workerGeneratePrimesByCribe() {
  onmessage = function(e) {
    const limit = e.data;
    let boolArr = Array(limit + 1).fill(true);
    let numArr = [];

    boolArr[0] = boolArr[1] = false;

    for (let i = 2; i * i <= limit; i++) {
      if (boolArr[i]) {
        for (let k = i * i; k <= limit; k += i) {
          boolArr[k] = false;
        }
      }
    }

    for (let i = 2; i <= limit; i++) {
      if (boolArr[i]) numArr.push(i);
    }

    postMessage(numArr.join(", "));
  };
}

// Worker de búsqueda binaria
function workerBinarySearch() {
  onmessage = function(e) {
    const { value, list } = e.data;
    let first = 0;
    let last = list.length - 1;
    let exists = false;

    while (first <= last) {
      let middle = Math.floor((first + last) / 2);
      let cmp = list[middle].localeCompare(value, 'es', { sensitivity: 'base' });

      if (cmp === 0) {
        exists = true;
        break;
      } else if (cmp > 0) {
        last = middle - 1;
      } else {
        first = middle + 1;
      }
    }

    postMessage(exists ? "SI EXISTE" : "NO EXISTE");
  };
}
